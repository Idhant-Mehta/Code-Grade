# CodeGrade Deployment Guide

## Option 1: Railway (Recommended - Easiest)

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your CodeGrade repository
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://your-railway-url.up.railway.app`
6. Railway will auto-detect and deploy

## Option 2: Render

1. Go to https://render.com
2. Create a new "Web Service"
3. Connect your GitHub repository
4. Settings:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start`
5. Add environment variables (same as above)
6. Deploy

## Option 3: Vercel + Railway (Frontend + Backend separate)

### Frontend (Vercel):
1. Go to https://vercel.com
2. Import your GitHub repo
3. Framework: Vite
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

### Backend (Railway):
1. Deploy server folder to Railway
2. Add all env vars including `FRONTEND_URL` pointing to Vercel URL

## Option 4: Local Production Build

```bash
# Build the frontend
npm run build

# Start production server (Linux/Mac)
npm run start

# Start production server (Windows)
npm run start:windows
```

Then access at http://localhost:3000

## Environment Variables for Production

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `GEMINI_API_KEY` | Google Gemini API key |
| `NODE_ENV` | Set to `production` |
| `PORT` | Server port (default: 3000) |
| `FRONTEND_URL` | Your production frontend URL |

## Post-Deployment Checklist

- [ ] Test user registration/login
- [ ] Test quiz creation with AI
- [ ] Test quiz taking
- [ ] Test results export
- [ ] Verify delete quiz works
- [ ] Check analytics page
