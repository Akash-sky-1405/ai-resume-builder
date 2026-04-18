# AI Resume Builder — Implementation Plan

## Project Overview

We're building a **full-stack AI Resume Builder** web app where users can sign up, fill in their resume details, get AI-generated professional summaries, pick from multiple templates, and download their resume as a PDF.

---

## Architecture (Simple Terms)

```mermaid
graph LR
    A[Browser - Frontend] -->|API Calls| B[Node.js Backend]
    B -->|Auth & Data| C[Firebase]
    B -->|AI Text| D[Gemini API]
    A -->|PDF Download| A
```

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | HTML + CSS + Vanilla JS | Beginner-friendly, no build tools needed |
| **Backend** | **Node.js + Express** | JavaScript everywhere — one language to learn |
| **Database & Auth** | **Firebase** (Firestore + Firebase Auth) | Free tier is generous, zero setup for auth, NoSQL is easier for beginners |
| **AI** | **Google Gemini API** | Free tier available, great quality, easy to use |
| **PDF** | html2pdf.js (client-side) | No server-side PDF rendering needed |

> [!TIP]
> **Why these choices?** Node.js means you write JavaScript on both frontend and backend. Firebase handles auth + database with almost no code. Gemini API has a generous free tier.

---

## Features Summary

1. ✅ User signup / login (Firebase Auth — email & Google sign-in)
2. ✅ Resume form (personal info, education, experience, skills, projects)
3. ✅ AI-generated professional summary / objective (Gemini API)
4. ✅ 3 resume templates (Modern, Classic, Minimal)
5. ✅ Live preview of resume
6. ✅ Download as PDF
7. ✅ Save & load resumes from Firebase

---

## Folder Structure

```
ai-resume-builder/
├── server/                    # Backend
│   ├── package.json
│   ├── .env                   # API keys (never commit this)
│   ├── server.js              # Express app entry point
│   ├── routes/
│   │   ├── auth.js            # Auth middleware
│   │   ├── resume.js          # CRUD for resumes
│   │   └── ai.js              # Gemini AI endpoints
│   └── config/
│       └── firebase.js        # Firebase Admin SDK init
│
├── client/                    # Frontend
│   ├── index.html             # Landing page
│   ├── login.html             # Login / signup page
│   ├── dashboard.html         # User dashboard
│   ├── editor.html            # Resume editor + preview
│   ├── css/
│   │   ├── style.css          # Global styles
│   │   ├── auth.css           # Auth page styles
│   │   ├── dashboard.css      # Dashboard styles
│   │   ├── editor.css         # Editor styles
│   │   └── templates.css      # Resume template styles
│   ├── js/
│   │   ├── firebase-config.js # Firebase client config
│   │   ├── auth.js            # Login/signup logic
│   │   ├── dashboard.js       # Dashboard logic
│   │   ├── editor.js          # Form + preview logic
│   │   ├── ai.js              # AI summary API calls
│   │   └── pdf.js             # PDF download logic
│   └── assets/
│       └── images/            # Logo, icons, etc.
│
└── README.md
```

---

## Modules Breakdown (Build Order)

We will build the project in **7 modules**, each with clear steps:

### Module 1: Project Setup & Landing Page
- Initialize Node.js project
- Set up Express server to serve static files
- Build a stunning landing page with hero section, features, and CTA

### Module 2: Firebase Auth (Signup / Login)
- Set up Firebase project
- Implement email/password and Google Sign-In
- Create login/signup page with form validation
- Auth state management (redirect if logged in/out)

### Module 3: Resume Editor Form
- Multi-section form (Personal Info, Education, Experience, Skills, Projects)
- Dynamic "add more" functionality for repeating sections
- Client-side form validation
- Auto-save to localStorage

### Module 4: AI-Powered Summary Generation
- Set up Gemini API on the backend
- Create API endpoint that takes resume data → returns AI summary
- Add "Generate with AI" button in the editor
- Display and edit the generated summary

### Module 5: Resume Templates & Live Preview
- Build 3 resume templates (Modern, Classic, Minimal)
- Live preview panel that updates as user types
- Template switcher with visual thumbnails

### Module 6: PDF Download
- Integrate html2pdf.js
- Render the selected template to PDF
- Handle formatting and page breaks

### Module 7: Save/Load Resumes + Dashboard
- Save resume data to Firestore
- Dashboard showing all saved resumes
- Load, edit, duplicate, delete resumes

---

## User Review Required

> [!IMPORTANT]
> **API Keys Needed:** You will need to create:
> 1. A **Firebase project** (free) at [console.firebase.google.com](https://console.firebase.google.com)
> 2. A **Google Gemini API key** (free tier) at [aistudio.google.com](https://aistudio.google.com)
>
> I'll guide you through both when we reach those modules.

> [!IMPORTANT]
> **Tech Stack Confirmation:** I'm recommending:
> - **Node.js + Express** for backend (instead of Python)
> - **Firebase** for database + auth (instead of MongoDB)
> - **Gemini API** for AI (instead of OpenAI — it has a free tier)
>
> Please confirm you're okay with these choices.

---

## Open Questions

1. **Do you already have a Firebase project or Gemini API key?** If not, I'll guide you through creating them.
2. **Are you okay with the 7-module approach?** We'll build one module at a time, and I'll wait for your confirmation before moving to the next.
3. **Do you have Node.js installed?** We'll need it for the backend. If not, I'll help you install it.

---

## Deployment Plan (Free Hosting)

| Component | Free Host | Notes |
|-----------|-----------|-------|
| Frontend | **Firebase Hosting** or **Vercel** | Free, fast CDN |
| Backend | **Render.com** or **Railway.app** | Free tier, auto-deploy from GitHub |
| Database | **Firebase Firestore** | Free tier: 1GB storage, 50K reads/day |

We'll cover deployment in detail after all modules are complete.

---

## Verification Plan

### After Each Module
- Visual check in the browser
- Test all interactive features manually

### Final Verification
- End-to-end flow: signup → fill form → generate AI summary → preview → download PDF
- Test on different screen sizes (responsive)
- Test with different browsers

---

## Setup & Local Development

- **Copy env sample:** Copy `.env.sample` to `server/.env` and fill in your keys (do not commit `server/.env`).
- **Firebase:** Create a Firebase project and replace the placeholder values in `client/js/firebase-config.js` with your project's settings (or use Firestore/Admin on the server if you prefer server-side auth).
- **Gemini API key:** Add your `GEMINI_API_KEY` to `server/.env` (used server-side only).
- **Install & run server:**

```bash
cd server
npm install
node server.js
```

- **Open app:** Visit `http://localhost:3000` (or your `PORT`)

If you'd like, I can create `server/.env` (with empty placeholders) locally, wire the Firebase config to read some values from the server, or add a small `README.md` with these steps — tell me which you'd prefer.
