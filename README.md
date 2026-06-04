# Complaints Management Platform

![Frontend](https://img.shields.io/badge/Frontend-HTML%2C%20CSS%2C%20JS-3b82f6)
![Backend](https://img.shields.io/badge/Backend-Node.js%2C%20Express-27a644)
![Database](https://img.shields.io/badge/Database-PostgreSQL-336791)
![AI Integration](https://img.shields.io/badge/AI-Gemini_2.0_Flash-orange)

> **Version:** 1.0.0  
> **Status:** Production  
> **Last Updated:** May 22, 2026

---

## 📚 Overview

**Complaints Management Platform** is a comprehensive, full-stack web application designed to streamline the process of lodging and resolving complaints. Built with modern technologies, this platform provides a seamless experience for citizens to report issues and for administrators to manage them efficiently.

### 🌟 Key Features

- **User Authentication**: Secure registration and login with email verification and password protection
- **AI-Powered Complaint Analysis**: Utilizes **Gemini 2.0 Flash** to analyze user complaints and generate intelligent follow-up questions for better context gathering
- **Dual Role Management**:
  - **Citizen**: Submit, track, and view personal complaints
  - **Admin**: View all complaints, manage resolutions, and maintain system integrity
- **Real-time Notifications**: Instant feedback for user actions and system updates
- **Modern User Interface**: Clean, responsive design with dark mode support
- **Data Persistence**: Reliable data storage using PostgreSQL

---

## 🚀 Tech Stack

| Category | Technology | Version | Description |
|----------|------------|---------|-------------|
| 🌐 **Frontend** | HTML | 5 | Structure and semantics |
| | CSS | 3 | Styling and layout |
| | JavaScript | ES6+ | Client-side logic |
| ⚙️ **Backend** | Node.js | 18+ | Runtime environment |
| | Express.js | 4+ | Web framework |
| 🗄️ **Database** | PostgreSQL | 15+ | Relational database |
| 🤖 **AI Integration** | Google Gemini 2.0 Flash | API | Natural language processing |
| 🛡️ **Security** | JWT (JSON Web Tokens) | - | Authentication and session management |
| | Bcrypt | 5.x | Password hashing |

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download Node.js](https://nodejs.org/)
- **PostgreSQL** (v15 or higher) - [Download PostgreSQL](https://www.postgresql.org/)
- **npm** (Node Package Manager) - Comes with Node.js
- **Google Gemini API Key** - [Get an API Key](https://ai.google.dev/gemini-api/docs/api-key)

---

## 🛠️ Installation & Setup

Follow these instructions to set up and run the project locally.

### 1. Backend Setup

```bash
# Clone the repository
git clone <repository-url>
cd Complaints-Management-Platform/Backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# Required variables:
# DB_HOST=localhost
# DB_USER=your_username
# DB_PASSWORD=your_password
# DB_NAME=your_database
# GEMINI_API_KEY=your_api_key
# PORT=5000

# Start the server
npm start
```

### 2. Database Setup

```bash
# Create database (if not exists)
createdb your_database_name

# Run migrations (if applicable)
# For this project, tables are created automatically
```

### 3. Frontend Setup

```bash
# Open a new terminal
cd Complaints-Management-Platform/Frontend

# No dependencies to install (vanilla JS)

# Start the application
# Open index.html in your browser
# Or use a simple HTTP server:
python3 -m http.server 8000
```

---

## 📂 Project Structure

```
Complaints-Management-Platform/
├── Backend/
│   ├── config/            # Database configuration
│   ├── routes/            # API route handlers
│   ├── services/          # Business logic
│   ├── middleware/        # Custom middleware (auth, validation)
│   ├── models/            # Database models (if using ORM)
│   ├── .env.example       # Environment variable template
│   └── server.js          # Application entry point
│
├── Frontend/
│   ├── index.html         # Main application entry point
│   ├── style.css          # Stylesheet
│   ├── app.js             # Core application logic
│   └── README.md          # Frontend documentation
│
├── README.md              # Project overview (this file)
└── .gitignore             # Gitignore configuration
```

---

## 🎨 User Interface Preview

### Login Page
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Complaint Submission
![Complaint Submission](screenshots/complaint.png)

### AI Question Generation
![AI Question](screenshots/ai_question.png)

### Admin View
![Admin View](screenshots/admin.png)

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `Backend/` directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database

# API Keys
GEMINI_API_KEY=your_google_gemini_api_key

# Server Configuration
PORT=5000

# Security
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/verify-register` | Verify OTP and complete registration |
| `POST` | `/api/auth/login` | Login with email and password |
| `GET` | `/api/complaints/my` | Get user's complaints |
| `GET` | `/api/complaints` | Get all complaints (admin) |
| `POST` | `/api/complaints/analyze` | Analyze complaint with AI |
| `POST` | `/api/complaints` | Submit new complaint |

---

## 🧪 Testing

### Frontend Testing

The frontend is vanilla JavaScript, so testing involves manual verification in the browser:

1. Open [Frontend/index.html](Frontend/index.html) in your browser
2. Verify all pages load correctly
3. Test each feature: registration, login, complaint submission, AI questions
4. Check console for JavaScript errors
5. Verify API calls work with your backend

### Backend Testing

Use [Postman](https://www.postman.com/) or `curl` to test API endpoints:

```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "[EMAIL_ADDRESS]", "password": "[PASSWORD]"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "[EMAIL_ADDRESS]", "password": "[PASSWORD]"}'
```

---

## ⚠️ Troubleshooting

### Common Issues

#### 1. CORS Errors

**Problem**: `Access to XMLHttpRequest at 'http://localhost:5000/api/auth/login' from origin 'http://localhost:8000' has been blocked by CORS policy...`

**Solution**: Ensure the backend has CORS enabled:

```javascript
// Backend/server.js
app.use(cors()); // Add this line after app initialization
```

#### 2. Database Connection Issues

**Problem**: `Connection refused` or authentication errors

**Solution**: Verify your PostgreSQL server is running and update `.env` with correct credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database
```

#### 3. AI Questions Not Generating

**Problem**: `gemini_api_key` is missing or invalid

**Solution**: Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey) and add it to your `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

#### 4. Frontend Not Loading

**Problem**: Blank page or CORS errors

**Solution**: Ensure you're running the frontend with a local server:

```bash
# Using Python
python3 -m http.server 8000

# Or using Node.js
npx serve Frontend
```

---

## ⏭️ Future Enhancements

- [ ] Email notifications for complaint status updates
- [ ] File upload support for complaints (screenshots, documents)
- [ ] Complaint escalation system
- [ ] Two-factor authentication (2FA)
- [ ] Search and filtering for complaints
- [ ] Admin roles and permissions
- [ ] Analytics and reporting dashboard
- [ ] Responsive design improvements

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support & Contact

For support, questions, or feedback:

- Create an issue in the repository
- Contact the development team at: [Your Email Address]

---

## 🙏 Acknowledgments

- Built with **Node.js** and **PostgreSQL**
- Frontend powered by **Vanilla JavaScript**
- AI integration with **Google Gemini**
- UI design inspired by modern web standards

---

**Happy Coding!** 🚀
