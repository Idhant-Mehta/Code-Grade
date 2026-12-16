# CodeGrade - AI-Powered Coding Quiz Platform

A modern web-based platform for creating, managing, and taking coding quizzes with AI-powered question generation. Built with React, Node.js/Express, and Supabase.

## Features

### For Teachers
- Create coding quizzes with multiple question types (MCQ, Output-based, Code Tracing, Error Finding)
- AI-powered question generation using Google Gemini
- Support for Python, C++, C, Java, and JavaScript
- Customizable grading rules (A, A-, B-, C, E)
- View student results and export to Excel
- Dashboard with quiz management

### For Students
- Browse and take available quizzes
- Timed quiz attempts with auto-submit
- Real-time progress tracking
- Performance analytics with charts
- View scores, grades, and history

### Technical
- Google OAuth authentication (Supabase Auth)
- Role-based access control (teacher/student)
- Express.js backend with Supabase database
- React + TypeScript frontend with Vite
- Tailwind CSS with glassmorphism design
- Dark mode support
- Rate limiting and security headers (Helmet)

## Prerequisites

- Node.js 18+
- A Supabase project (free tier works)
- Google Gemini API key (optional, for AI question generation)

## Setup

### 1. Clone and Install

```bash
git clone https://github.com/Idhant-Mehta/Code-Grade.git
cd Code-Grade/CodeGrade
npm install
```

### 2. Configure Environment

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (server only)

Optional:
- `GEMINI_API_KEY` - Google Gemini API key for AI question generation

### 3. Set Up Database

Run the SQL schema in your Supabase SQL editor:

[Open the schema](CodeGrade/database/schema.sql) and copy its contents into the editor.

### 4. Configure Google OAuth

1. Go to Supabase Dashboard -> Authentication -> Providers -> Google
2. Enable Google provider and configure with your Google Cloud credentials
3. Set the redirect URL to your app's `/auth/callback` route

### 5. Run Development Server

```bash
npm run dev
```

This starts both the frontend (port 5173) and backend (port 3000) concurrently.

## Project Structure

```
CodeGrade/
├── server/
│   └── index.js          # Express backend (API routes, auth, Supabase)
├── src/
│   ├── components/
│   │   ├── layout/       # Navbar, Layout
│   │   └── ui/           # GlassCard, Button, Input, Modal, Badge, ProgressBar
│   ├── pages/
│   │   ├── auth/         # Login, OAuth callback
│   │   ├── dashboard/    # Teacher & Student dashboards
│   │   ├── quiz/         # Quiz list, Quiz attempt
│   │   ├── teacher/      # Create quiz
│   │   └── analytics/    # Performance analytics
│   ├── stores/           # Zustand state management
│   ├── lib/              # Supabase client, API helpers, AI service
│   └── types/            # TypeScript type definitions
├── database/
│   └── schema.sql        # Supabase database schema
├── .env.example          # Environment variable template
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## API Endpoints

### Quizzes
- `GET /api/quizzes` - List all quizzes (with optional language/status filters)
- `GET /api/quizzes/:id` - Get quiz with questions
- `POST /api/quizzes` - Create a new quiz (teacher)
- `DELETE /api/quizzes/:id` - Delete a quiz (teacher)

### Quiz Attempts
- `POST /api/attempts/start` - Start a quiz attempt
- `POST /api/attempts/:id/submit` - Submit quiz answers

### Results
- `GET /api/results/quiz/:quizId` - Get results for a quiz
- `GET /api/results/student/:studentId` - Get student's results
- `GET /api/export/quiz/:quizId` - Export results to Excel

### AI
- `POST /api/ai/generate` - Generate questions with Gemini AI

### Users
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id` - Update user profile

## Deployment

### Vercel (Frontend + Serverless)
```bash
npm run build
# Deploy via Vercel CLI or GitHub integration
```

### Traditional Server
```bash
npm run build
npm start
```

## Security Notes

- Never commit `.env` or `.env.production` files
- Rotate your Supabase service role key if exposed
- The Gemini API key should be server-side only
- CORS is configured for the frontend URL in production
- Rate limiting is enabled (100 requests per 15 min per IP)

## License

This project is for educational purposes.
