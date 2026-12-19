# CheckYoSpecs — CloudComputingStepmother1 (React + Vite Edition)

**CAK3EAB3 — Distributed and Cloud Computing (Group 4, Telkom University)**

Full-stack React + Vite frontend and Flask REST API for **CheckYoSpecs**, structured around **Twelve-Factor App** principles and pre-configured for zero-config deployment on **Vercel**.

- **GitHub Repository:** [https://github.com/ZarKoTroVisk/CloudComputingStepmother1](https://github.com/ZarKoTroVisk/CloudComputingStepmother1)
- **Active Branch (`React-Vite`):** [https://github.com/ZarKoTroVisk/CloudComputingStepmother1/tree/React-Vite](https://github.com/ZarKoTroVisk/CloudComputingStepmother1/tree/React-Vite)

---

## Twelve-Factor App Implementation (Assignment 13 — Q3)

1. **I. Codebase**
   - Tracked in a single Git repository on GitHub (`https://github.com/ZarKoTroVisk/CloudComputingStepmother1`) shared across local development and cloud deployments without code changes.
   - `.gitignore` excludes virtual environments (`venv/`, `.venv/`, `backend/venv/`), Python bytecode caches (`__pycache__/`, `*.py[cod]`), frontend dependencies & build outputs (`node_modules/`, `dist/`), archive bundles (`*.zip`), and local environment secrets (`.env`, `backend/.env`, `frontend/.env`).

2. **II. Dependencies**
   - **Python Backend:** All direct and transitive packages (`Flask==3.1.3`, `flask-cors==6.0.5`, `python-dotenv==1.0.1`, and sub-dependencies) are explicitly declared and pinned with exact versions (`==`) in `requirements.txt` (mirrored in `backend/requirements.txt`), and isolated via Python `venv` or Conda (`conda.yml` / `backend/environment.yml`).
   - **React + Vite Frontend:** All JavaScript dependencies and build tools are explicitly declared in `frontend/package.json` and deterministically locked in `frontend/package-lock.json`.

3. **III. Config (Development Configuration)**
   - **Backend Config:** All environment-specific settings (`APP_ENV`, `FLASK_HOST`, `FLASK_PORT`, `FLASK_DEBUG`, `CORS_ORIGINS`, `DEFAULT_PAGE_LIMIT`, and demo authentication credentials) are externalized into `backend/.env` (templated by `backend/.env.example`) and loaded via `backend/config.py` using `python-dotenv`.
   - **Frontend Config:** Frontend API base routing (`VITE_API_BASE`) is externalized via Vite environment variables (`import.meta.env.VITE_API_BASE`, templated by `frontend/.env.example`).

---

## Project Structure

- `.gitignore` — Excludes `venv/`, `__pycache__/`, `.env`, `node_modules/`, `dist/`, and local artifacts
- `requirements.txt` & `backend/requirements.txt` — Pinned Python dependency manifests
- `conda.yml` & `backend/environment.yml` — Reproducible Conda environment manifests (`checkyospecs`)
- `backend/config.py` — Loads development/production configuration from environment variables / `.env`
- `backend/.env.example` — Documented backend environment variable template (Twelve-Factor: **Config**)
- `backend/app.py` & `backend/data.py` — Flask REST API (`Config`-driven) + in-memory `HARDWARE_SPECS`, `GAMES` (`G01`–`G10`), and env-seeded `USERS`
- `api/index.py` & `vercel.json` — Vercel Python Serverless Function entrypoint & SPA rewrite config
- `frontend/` — React + Vite single-page application (`package.json`, `package-lock.json`, `.env.example`):
  - `src/pages/HomePage.jsx` (`/`) — Main User Dashboard (hardware selector, paginated games list, live spec comparison & FPS demo preview)
  - `src/pages/ProfilesPage.jsx` (`/profiles`) — Group 4 Team Profiles
  - `src/pages/LoginPage.jsx` (`/login`) & `src/pages/RegisterPage.jsx` (`/register`) — Login & Register screens
  - `src/pages/AdminPage.jsx` (`/admin`) — Admin CRUD Dashboard
  - `src/pages/HealthCheckPage.jsx` (`/health`) — Backend health-check screen displaying active `environment` & `port`
  - `src/context/AuthContext.jsx` & `src/components/Header.jsx` — Shared auth state & navigation header
  - `src/styles.css` — Design System (`#1D356D`, `#52366F`, `#86396E`, `#C23E73`, `Inter`, `JetBrains Mono`)

---

## Local Development (Isolated Dependencies & Config)

### 1. Clone the Repository
```bash
git clone -b React-Vite https://github.com/ZarKoTroVisk/CloudComputingStepmother1.git
cd CloudComputingStepmother1
```

### 2. Apply Development Configuration (`.env`)
```bash
# Linux / macOS:
cp backend/.env.example backend/.env
# Windows (CMD):
copy backend\.env.example backend\.env
```
*(Optional: copy `frontend/.env.example` to `frontend/.env` if overriding `VITE_API_BASE=/api`.)*

### 3. Isolate & Run the Flask Backend (`http://localhost:5000`)

#### Option A: Python `venv` + Pinned `requirements.txt` (Recommended)
```bash
# 1. Create an isolated virtual environment
python3 -m venv venv

# 2. Activate the virtual environment
# On Linux / macOS:
source venv/bin/activate
# On Windows (CMD):
venv\Scripts\activate.bat
# On Windows (PowerShell):
venv\Scripts\Activate.ps1

# 3. Install exact pinned dependencies
pip install -r requirements.txt

# 4. Start the Flask API server
python backend/app.py
```

#### Option B: Conda Environment via `conda.yml` / `backend/environment.yml`
```bash
# 1. Create the isolated Conda environment from YAML
conda env create --file=conda.yml
conda env list

# 2. Activate the environment
conda activate checkyospecs

# 3. Start the Flask API server
python backend/app.py
```
Verify configuration is active at `http://localhost:5000/api/health`.

### 4. Install & Run the React + Vite Frontend (`http://localhost:5173`)
Open a second terminal from the project root:
```bash
cd frontend
npm ci
npm run dev
```
*(Alternatively, `npm install` can be used.)* Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## Deploy to Vercel

### Option A: Import from GitHub (Recommended)
1. Go to [vercel.com/new](https://vercel.com/new) and import [`ZarKoTroVisk/CloudComputingStepmother1`](https://github.com/ZarKoTroVisk/CloudComputingStepmother1) (branch `React-Vite`).
2. Keep **Root Directory** as `.` (the repository root) — Vercel automatically reads `vercel.json`, installs pinned Python dependencies from `requirements.txt`, builds `frontend/dist`, and deploys `api/index.py` as a Python Serverless Function.
3. Configure any production environment variables (`APP_ENV=production`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, etc.) in Vercel Project Settings → **Environment Variables**.
4. Click **Deploy**.

### Option B: Deploy via Vercel CLI
```bash
cd CloudComputingStepmother1
npx vercel
# For production deployment:
npx vercel --prod
```

> **Note on Serverless State:** Because `backend/data.py` stores `GAMES` and `USERS` in in-memory Python dictionaries (no external database per course requirements), read queries and env-configured demo credentials work permanently on Vercel, while runtime registrations or admin CRUD edits persist only while a serverless instance stays warm and reset on cold starts.

---

## Demo Credentials (Default `.env.example`)
- **Admin:** `admin@checkyospecs.io` / `password123`
- **User:** `user@checkyospecs.io` / `password123`

## Group 4 Members
- Farrell Jeremiah Nusah (103012440009)
- Putu Argya Deriandra (103012440010)
- Hafizh Azrial (103012440017)
- Muhammad Hadyan Ghossan Susilo (103012440008)
