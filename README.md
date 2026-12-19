# CloudComputingStepmother1 (React + Vite Edition)

Full-stack React + Vite frontend and Flask API for **CheckYoSpecs**, pre-configured for zero-config deployment on **Vercel**.

## Structure
- `vercel.json` — Builds `frontend/dist`, rewrites `/api/*` to the Flask serverless function, and falls back client routes to `index.html`
- `api/index.py` & `requirements.txt` — Vercel Python Serverless Function entrypoint exporting the Flask `app`
- `backend/app.py` & `backend/data.py` — Flask REST API + hardcoded `HARDWARE_SPECS`, `GAMES` (`G01`–`G10`), and `USERS` dicts
- `frontend/` — React + Vite single-page application:
  - `src/pages/HomePage.jsx` (`/`) — Main User Dashboard (hardware selector, paginated games list, live spec comparison & FPS demo preview)
  - `src/pages/ProfilesPage.jsx` (`/profiles`) — Group 4 Team Profiles
  - `src/pages/LoginPage.jsx` (`/login`) & `src/pages/RegisterPage.jsx` (`/register`) — Login & Register screens
  - `src/pages/AdminPage.jsx` (`/admin`) — Admin CRUD Dashboard
  - `src/pages/HealthCheckPage.jsx` (`/health`) — Backend health-check screen (converted from `CCS1HTML.html`)
  - `src/context/AuthContext.jsx` & `src/components/Header.jsx` — Shared auth state & navigation header
  - `src/styles.css` — Design System (`#1D356D`, `#52366F`, `#86396E`, `#C23E73`, `Inter`, `JetBrains Mono`)

## Deploy to Vercel

### Option A: Import from GitHub / GitLab (Recommended)
1. Push this directory (`CloudComputingStepmother1-react`) as a Git repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep **Root Directory** as `.` (the repository root) — Vercel automatically reads `vercel.json`, builds `frontend/dist`, and deploys `api/index.py` as a Python Serverless Function.
4. Click **Deploy**.

### Option B: Deploy via Vercel CLI
```bash
cd "/home/hafizhazrial/Documents/Cloud Compute Course/CloudComputingStepmother1-react"
npx vercel
# For production deployment:
npx vercel --prod
```

> **Note on Serverless State:** Because `backend/data.py` stores `GAMES` and `USERS` in in-memory Python dictionaries (no external database per course requirements), read queries and demo credentials work permanently on Vercel, while runtime registrations or admin CRUD edits persist only while a serverless instance stays warm and reset on cold starts.

## Local Development
1. **Run the Flask Backend (`http://localhost:5000`):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
2. **Run the React + Vite Frontend (`http://localhost:5173`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

## Demo Credentials
- **Admin:** `admin@checkyospecs.io` / `password123`
- **User:** `user@checkyospecs.io` / `password123`

## Group 4 Members
- Farrell Jeremiah Nusah (103012440009)
- Putu Argya Deriandra (103012440010)
- Hafizh Azrial (103012440017)
- Muhammad Hadyan Ghossan Susilo (103012440008)
