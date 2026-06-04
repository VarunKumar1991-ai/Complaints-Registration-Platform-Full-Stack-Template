# Implementation Plan: Complaints Registration Platform

This plan outlines the steps to build the full-stack Complaints Registration Platform as per the requirements specified in `BACKEND.md` and `FRONTEND.md`.

## User Review Required

> [!WARNING]
> Please review this plan, particularly the database connection and environment variables. The backend requires a Supabase PostgreSQL URL and Gmail App Passwords to function correctly. You will need to provide these variables in a `.env` file after the basic setup is complete.
> Also note that passwords will be stored in plain text exactly as specified in the requirements.

## Open Questions

> [!IMPORTANT]
> 1. Do you already have a Supabase project and database URL ready to use?
> 2. Do you have a Gmail account and App Password ready for Nodemailer?
> 3. Do you have a Gemini API key ready for use?
> 
> *If you don't have these right now, we can still write the code, but you'll need them to test the functionality.*

## Proposed Changes

---

### Backend
The backend will be built with Node.js, Express, Drizzle ORM, and Supabase.

#### [NEW] Backend/package.json
Initialize Node.js project and define dependencies (`express`, `cors`, `dotenv`, `jsonwebtoken`, `cookie-parser`, `nodemailer`, `@google/genai`, `drizzle-orm`, `postgres`) and dev dependencies (`drizzle-kit`, `tsx`).

#### [NEW] Backend/drizzle.config.ts
Configuration for Drizzle to generate migrations and connect to the Supabase Postgres database.

#### [NEW] Backend/db/schema.ts
Define the `users` and `complaints` tables using Drizzle ORM matching the schema in `BACKEND.md`.

#### [NEW] Backend/db/index.ts
Setup database connection to Supabase using `postgres` and `drizzle-orm`.

#### [NEW] Backend/server.js
The main Express server setup:
- Configures CORS (allowing credentials and origin).
- Setup JSON parsing and cookie-parser.
- Sets up routes for auth (`/api/auth/*`), AI (`/api/ai/*`), and complaints (`/api/complaints/*`, `/api/admin/*`).
- Defines all endpoints directly in `server.js` (or broken into route files if preferred, but `server.js` is simpler for this scope).

#### [NEW] Backend/.env.example
Template for environment variables:
`DATABASE_URL`, `GMAIL_USER`, `GMAIL_PASS`, `GEMINI_API_KEY`, `JWT_SECRET`, `PORT`

---

### Frontend
A plain HTML, CSS, and JS Single Page Application (SPA).

#### [NEW] Frontend/index.html
The main entry point. Will contain container `div`s for each page:
- Register Page (`#register-page`)
- Login Page (`#login-page`)
- Complaint Submission Page (`#submit-complaint-page`)
- My Complaints Page (`#my-complaints-page`)
- Admin Dashboard (`#admin-dashboard-page`)

#### [NEW] Frontend/style.css
Custom CSS to make the app look modern, responsive, and visually excellent using CSS variables, flexbox, and simple animations as per standard dynamic design practices.

#### [NEW] Frontend/app.js
The main client-side script managing logic:
- Fetching backend API endpoints (with credentials to send/receive cookies).
- DOM manipulation to switch between views (SPA logic).
- Handling form submissions, authentication flows (OTP, Register, Login), and complaints flow.

## Verification Plan

### Automated/Local Tests
- Run `npm run dev` (or `node server.js`) in the Backend folder.
- Open `Frontend/index.html` via Live Server or a simple HTTP server (to ensure correct origin matching for CORS).
- Test the Register flow (send OTP -> Verify -> Setup Password).
- Test the Login flow.
- Test User Submission of a complaint and interaction with the AI follow-up.
- Test User dashboard viewing of complaints.
- Manually change a user's role to `admin` in the database, login, and verify access to the Admin Dashboard.

### Manual Verification
- I will need you to provide real `.env` values or allow me to test the application logic using mocked endpoints if credentials are not available yet.
