import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
import jwt from 'jsonwebtoken';
import { db } from './db/index.js';
import { users, complaints } from './db/schema.js';
import { eq, desc } from 'drizzle-orm';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: true,
    credentials: true
}));

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy' });

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
    }
});

// Middleware to check auth
const authMiddleware = (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
};

const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

// --- AUTH ENDPOINTS ---

app.post('/api/auth/send-otp', async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) return res.status(400).json({ error: 'Name and email required' });

        const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
        if (existingUser.length > 0 && existingUser[0].is_verified) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otp_expiry = new Date(Date.now() + 10 * 60000); // 10 mins

        if (existingUser.length > 0) {
            await db.update(users).set({ otp, otp_expiry, name }).where(eq(users.email, email));
        } else {
            await db.insert(users).values({ name, email, password: 'pending', otp, otp_expiry });
        }

        if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
            await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: email,
                subject: 'Your Registration OTP',
                text: `Your OTP is: ${otp}`
            });
        } else {
            console.log(`[Development Mode] OTP for ${email}: ${otp}`);
        }

        res.json({ message: 'OTP sent successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, otp, password } = req.body;
        if (!email || !otp || !password) return res.status(400).json({ error: 'Missing fields' });

        const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
        if (existingUser.length === 0) return res.status(400).json({ error: 'User not found' });
        
        const user = existingUser[0];
        if (user.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
        if (new Date() > user.otp_expiry) return res.status(400).json({ error: 'OTP expired' });

        await db.update(users).set({ 
            is_verified: true, 
            password, // Stored in plain text as requested
            otp: null, 
            otp_expiry: null 
        }).where(eq(users.id, user.id));

        res.json({ message: 'Registered successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
        
        if (result.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
        
        const user = result[0];
        if (!user.is_verified) return res.status(401).json({ error: 'Account not verified' });
        if (user.password !== password) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
        
        res.cookie('jwt', token, {
            httpOnly: false,
            secure: false,
            sameSite: 'lax'
        });

        res.json({ name: user.name, email: user.email, role: user.role });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('jwt');
    res.json({ message: 'Logged out' });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
    res.json({ name: req.user.name, email: req.user.email, role: req.user.role });
});

// --- COMPLAINTS ENDPOINTS ---

app.post('/api/ai/question', authMiddleware, async (req, res) => {
    try {
        const { complaint_text } = req.body;
        if (!complaint_text) return res.status(400).json({ error: 'Complaint text required' });

        if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'dummy') {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-lite',
                contents: `Based on the following complaint, generate exactly one short, relevant follow-up question to ask the user for more details. Do not include any other text.\n\nComplaint: ${complaint_text}`
            });
            res.json({ question: response.text });
        } else {
            // Dummy response if no API key
            res.json({ question: 'Can you provide more specific details about when this occurred?' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/complaints', authMiddleware, async (req, res) => {
    try {
        const { complaint_text, ai_question, ai_answer } = req.body;
        if (!complaint_text) return res.status(400).json({ error: 'Complaint text required' });

        const result = await db.insert(complaints).values({
            user_id: req.user.id,
            complaint_text,
            ai_question,
            user_answer: ai_answer
        }).returning();

        res.json(result[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/complaints/my', authMiddleware, async (req, res) => {
    try {
        const result = await db.select().from(complaints)
            .where(eq(complaints.user_id, req.user.id))
            .orderBy(desc(complaints.created_at));
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/admin/complaints', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        // We need a join to get user details
        const result = await db.select({
            id: complaints.id,
            complaint_text: complaints.complaint_text,
            ai_question: complaints.ai_question,
            user_answer: complaints.user_answer,
            created_at: complaints.created_at,
            user_name: users.name,
            user_email: users.email
        })
        .from(complaints)
        .leftJoin(users, eq(complaints.user_id, users.id))
        .orderBy(desc(complaints.created_at));
        
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
