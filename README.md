# 🩺 Aura - AI Customer Support Chatbot for Smart Hospital

A modern, full-stack hospital customer support portal providing 24/7 patient assistance. Powered by the official **Google Gemini AI SDK** (with automatic offline interactive mock fallbacks) and a high-performance **MongoDB** database, built with a premium **glassmorphic** responsive **React (Vite) + Node.js (Express)** SaaS architecture.

---

## 🚀 Key Features

* **Aura AI Assistant**: Multi-turn support chatbot grounded under hospital guidelines for booking clinic appointments, checking billing co-pay policies, mapping floor layouts, and checking visiting hours.
* **Smart Diagnostics Warning**: Aura automatically identifies active pain symptoms and issues medical emergency warnings, redirecting users to call 911 or proceed to Emergency Care.
* **SplashCursor WebGL Fluid Trail**: A high-performance interactive fluid simulation overlay that renders gorgeous rainbow-colored liquid paths behind pointer moves and mouse clicks.
* **SplashToggle Control**: A global sparkles control switch in the navigation bars that allows users to toggle the WebGL interactive trails on or off dynamically (settings saved in `localStorage` across page updates).
* **Galaxy WebGL Star Background**: A high-performance interactive space particle backdrop covering all layout files (`AppLayout`, `AuthLayout`, `Landing`) with real-time mouse repulsion, twinkle animations, and full scrolled viewport coverage (solving "bottom whites" background gaps).
* **GPU-Accelerated Smooth Scrolling**: Global smooth-scroll physics combined with GPU rendering promotions (`translate3d`, `will-change`, `backface-visibility`) on glass panels, rendering lag-free 60fps/120fps scrolling over active WebGL canvases.
* **Horizontal Nav Centering & Shift Fix**: A sleek layout hub for navigation tabs aligned with custom border dimensions and event listeners (`preventDefault`) to prevent page offsets or vertical shifting ("scroll up" bug).
* **Support Ticket Desk**: File tickets, choose priority categories (Billing, Appointment, Technical, General), track real-time resolution logs, and adjust urgency levels.
* **FAQ Knowledge Base**: Instantly search pre-seeded FAQs and filter questions by hospital department categories.
* **Global System Broadcast Manager**: Real-time announcement banners published by the administrator with severity colors (Info, Warning, Critical) and session-based smart dismissal.
* **Admin Operations Console & Audit Trail**: A secure administrator dashboard (`admin@smarthospital.com`) featuring user profile managers, ticket priority adjusters, Recharts analytic trends, and a terminal-themed real-time scrolling system audit logs console.

---

## 📂 Project Structure

```
smart-hospital-support/
├── package.json               # Root scripts to trigger frontend + backend concurrently
├── README.md                  # Comprehensive setup instructions
├── backend/
│   ├── package.json           # Node packages (express, mongoose, jwt, gemini sdk)
│   ├── .env.example           # Server env config variables
│   ├── server.js              # Server entry point
│   ├── config/db.js           # Database connection utilities
│   ├── middleware/auth.js     # JWT route authorization hooks
│   ├── models/                # User, ChatHistory, Ticket, FAQ, Analytics Mongoose models
│   ├── controllers/           # Auth, Chat, Tickets, FAQs, and Admin logic
│   └── routes/                # Express API router definitions
└── frontend/
    ├── package.json           # React packages (tailwindcss, recharts, framer-motion, ogl)
    ├── index.html             # Vite entrypoint
    ├── tailwind.config.js     # Brand palette dark-mode styles
    ├── vite.config.js         # Port proxy configurations
    └── src/
        ├── main.jsx           # ReactDOM bootstrapper
        ├── index.css          # Glassmorphic base layers & ambient glows
        ├── App.jsx            # React routing rules
        ├── contexts/          # JWT session authorization state hook
        ├── services/api.js    # Intercepted Axios api instances
        ├── layouts/           # AppLayout (secure) & AuthLayout shells
        ├── components/        # Sidebar, Navbar, ThemeToggle, SplashToggle, StatCard, GlassCard, Galaxy, SplashCursor
        └── pages/             # Landing, Login, Signup, Dashboard, Chat, Tickets, FAQ, Admin
```

---

## 🛠️ Step-by-Step Installation Guide

### 1. Prerequisites
Ensure you have the following installed on your system:
* **Node.js** (v18.0.0 or higher recommended)
* **MongoDB** (Local Community Edition or a MongoDB Atlas URI string)
* *Optional*: **Google Gemini API Key** (Obtain from [Google AI Studio](https://aistudio.google.com/)). If omitted, Aura will automatically run in **Mock Evaluation Mode**, returning pre-configured answers seamlessly.

---

### 2. Fast-Track Project Setup

Open your terminal, navigate to the project root directory, and run the automated installation script:

```bash
# Installs dependencies concurrently in the root, backend, and frontend directories
npm run install-all
```

---

### 3. Environment Variable Settings

#### Backend Environment Settings
Create a `.env` file under `/backend` (or copy `/backend/.env.example` to `/backend/.env`):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-hospital
JWT_SECRET=super_secret_jwt_token_for_smart_hospital_123!
GEMINI_API_KEY=your_gemini_api_key_here
```

#### Frontend Environment Settings
Create a `.env` file under `/frontend` (or copy `/frontend/.env.example` to `/frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 4. Running the Project Locally

Start both the React dev client and the Express backend API server concurrently with one command from the project root:

```bash
# Starts both frontend client (port 5173) and backend API (port 5000)
npm run dev
```

* **Frontend Hub**: `http://localhost:5173`
* **Backend API Docs**: `http://localhost:5000`

---

## 🧪 Evaluation & Demo Shortcuts

To make testing the portal a breeze, we have added **Bypass Evaluation Buttons** on the Login screen!
1. **Patient Test Account**: Tapping **Patient Login** immediately authenticates you as a mock patient (John Doe), showing active ticket lists and chat history logs.
2. **Admin Test Account**: Tapping **Admin Login** immediately authenticates you as a mock administrator (admin@smarthospital.com), granting access to the secure Recharts analytics curves, ticket resolutions editor, system broadcast coordinator, and terminal audit console.

*If evaluating on a brand-new MongoDB database, simply use the **Join Portal** (Sign Up) page to register a custom account under either **Patient User** or **Admin Console** role on the fly!*

---

## 🌐 Production Deployment Recommendations

### Backend Deployment (Node.js/Express)
1. **Hosting**: Deploy to Render, Railway, Heroku, or AWS Elastic Beanstalk.
2. **MongoDB**: Connect to a free-tier **MongoDB Atlas** shared cluster, updating the `MONGO_URI` env value.
3. **Node Environment**: Set `NODE_ENV=production` inside your environment panel.

### Frontend Deployment (React/Vite Static Site)
1. **Compile Bundle**: Compile the optimized production build:
   ```bash
   npm run build --prefix frontend
   ```
2. **Hosting**: Upload the output `/frontend/dist` directory to Vercel, Netlify, or AWS S3.
3. **API Binding**: Configure the static deployment `VITE_API_URL` environment variable to match your live backend URL (e.g. `https://api.smarthospital.com/api`).
