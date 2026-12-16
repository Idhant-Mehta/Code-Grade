# CodeGrade - Coding Quiz Platform

> A modern, Apple-inspired web platform for conducting coding quizzes in colleges.

![CodeGrade](https://img.shields.io/badge/CodeGrade-v1.0.0-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

## Features

### For Students
- Login with college email (@thapar.edu only) or Google Workspace
- View and attempt available quizzes
- Real-time timer with auto-submission
- Review attempted questions and correct answers
- Detailed performance analytics with personalized suggestions

### For Teachers
- Create quizzes for C, C++, Java, Python, JavaScript
- Multiple question types: MCQ, Output-based, Code tracing, Error identification
- Customizable grading rules (A, A-, B-, C, E)
- Assign quizzes to specific student groups
- Export results as Excel files

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, Framer Motion |
| State | Zustand |
| Backend | Node.js, Express |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth + Google OAuth |
| Excel Export | ExcelJS |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Idhant-Mehta/Code-Grade.git
   cd Code-Grade/CodeGrade
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your credentials:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   JWT_SECRET=your-jwt-secret
   ```

4. **Set up the database**
   - Go to Supabase Dashboard > SQL Editor
   - Run the contents of `database/schema.sql`

5. **Configure Google OAuth (Supabase)**
   - Go to Supabase Dashboard > Authentication > Providers > Google
   - Enable Google provider
   - Add your Google OAuth credentials
   - In Google Cloud Console, restrict to `@thapar.edu` domain

### Running the Application

**Development Mode (Frontend + Backend)**
```bash
pnpm dev
# or
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

**Frontend Only**
```bash
pnpm dev:frontend
```

**Backend Only**
```bash
pnpm dev:backend
```

### Building for Production

```bash
pnpm build
```

### Linting & Formatting

```bash
# Run ESLint
pnpm lint

# Fix ESLint issues
pnpm lint:fix

# Format with Prettier
pnpm format

# Check formatting
pnpm format:check
```

## Project Structure

```
CodeGrade/
├── src/
│   ├── components/
│   │   ├── ui/          # Reusable UI components (GlassCard, Button, etc.)
│   │   └── layout/      # Layout components (Navbar, Layout)
│   ├── pages/
│   │   ├── auth/        # Login, AuthCallback
│   │   ├── dashboard/   # Student & Teacher dashboards
│   │   ├── quiz/        # QuizList, QuizAttempt
│   │   ├── teacher/     # CreateQuiz
│   │   └── analytics/   # Performance analytics
│   ├── stores/          # Zustand state management
│   ├── lib/             # Utilities, Supabase client
│   ├── types/           # TypeScript type definitions
│   ├── App.tsx          # Main app with routing
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── server/
│   └── index.js         # Express backend
├── database/
│   └── schema.sql       # Supabase database schema
├── public/              # Static assets
└── package.json
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) | Yes |
| `PORT` | Backend server port (default: 3000) | No |
| `JWT_SECRET` | JWT secret for sessions | Yes |
| `FRONTEND_URL` | Frontend URL for CORS | No |
| `ALLOWED_EMAIL_DOMAIN` | Allowed email domain (default: thapar.edu) | No |

## Security Features

- Email domain restriction (@thapar.edu only)
- Google OAuth restricted to college workspace
- Role-based access control (Student/Teacher)
- One quiz attempt per student
- Quiz locking after submission
- Rate limiting on API endpoints
- Helmet security headers

## API Endpoints

### Quizzes
- `GET /api/quizzes` - List all quizzes
- `GET /api/quizzes/:id` - Get quiz details
- `POST /api/quizzes` - Create quiz (teacher only)

### Attempts
- `POST /api/attempts/start` - Start quiz attempt
- `POST /api/attempts/:id/submit` - Submit quiz

### Analytics
- `GET /api/analytics/student/:id` - Get student analytics

### Export
- `GET /api/export/quiz/:id` - Export quiz results to Excel

## Deployment

### Vercel (Frontend)
1. Connect repository to Vercel
2. Set environment variables
3. Deploy

### Railway/Render (Backend)
1. Create new service
2. Connect repository
3. Set environment variables
4. Set start command: `node server/index.js`

### Docker
```dockerfile
# Dockerfile example
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "server/index.js"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

---

Built with love for Thapar University by CodeGrade Team
