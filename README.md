# CloudComputingStepmother1 — CheckYoSpecs (React + Vite Edition)

Full-stack React + Vite frontend and Flask REST API for **CheckYoSpecs**, structured around **Twelve-Factor App** principles and pre-configured for zero-config deployment on **Vercel**.

- **GitHub Repository:** [https://github.com/ZarKoTroVisk/CloudComputingStepmother1](https://github.com/ZarKoTroVisk/CloudComputingStepmother1)
- **Active Branch (`React-Vite`):** [https://github.com/ZarKoTroVisk/CloudComputingStepmother1/tree/React-Vite](https://github.com/ZarKoTroVisk/CloudComputingStepmother1/tree/React-Vite)

---

## Twelve-Factor App Methodology

1. **I. Codebase**
   - Tracked in a single Git repository on GitHub (`https://github.com/ZarKoTroVisk/CloudComputingStepmother1`) shared across local development and cloud deployments.
   - `.gitignore` excludes virtual environments (`venv/`, `.venv/`), Python bytecode caches (`__pycache__/`, `*.py[cod]`), frontend dependencies & build outputs (`node_modules/`, `dist/`), archive bundles (`*.zip`), and local environment secrets (`.env`, `.env.*`).

2. **II. Dependencies**
   - **Python Backend:** All direct and transitive packages are explicitly declared and pinned with exact versions (`==`) in `requirements.txt` (mirrored in `backend/requirements.txt`) and isolated using a dedicated virtual environment (`venv`), or via Conda using `conda.yml`.
   - **React + Vite Frontend:** All JavaScript dependencies and build tools are explicitly declared in `frontend/package.json` and deterministically locked in `frontend/package-lock.json`.

---

## Project Structure

- `.gitignore` — Excludes `venv/`, `__pycache__/`, `.env`, `node_modules/`, `dist/`, and local artifacts
- `requirements.txt` & `backend/requirements.txt` — Pinned Python dependencies (`Flask==3.1.3`, `flask-cors==6.0.5`, and pinned sub-dependencies)
- `conda.yml` — Reproducible Conda environment specification (`checkyospecs`) with pinned pip packages
- `vercel.json` — Builds `frontend/dist`, rewrites `/api/*` to the Flask serverless function, and falls back client routes to `index.html`
- `api/index.py` — Vercel Python Serverless Function entrypoint exporting the Flask `app`
- `backend/app.py` & `backend/data.py` — Flask REST API + in-memory `HARDWARE_SPECS`, `GAMES` (`G01`–`G10`), and `USERS` dictionaries
- `frontend/` — React + Vite single-page application (`package.json` & `package-lock.json`):
  - `src/pages/HomePage.jsx` (`/`) — Main User Dashboard (hardware selector, paginated games list, live spec comparison & FPS demo preview)
  - `src/pages/ProfilesPage.jsx` (`/profiles`) — Group 4 Team Profiles
  - `src/pages/LoginPage.jsx` (`/login`) & `src/pages/RegisterPage.jsx` (`/register`) — Login & Register screens
  - `src/pages/AdminPage.jsx` (`/admin`) — Admin CRUD Dashboard
  - `src/pages/HealthCheckPage.jsx` (`/health`) — Backend health-check screen
  - `src/context/AuthContext.jsx` & `src/components/Header.jsx` — Shared auth state & navigation header
  - `src/styles.css` — Design System (`#1D356D`, `#52366F`, `#86396E`, `#C23E73`, `Inter`, `JetBrains Mono`)

---

## Local Development (Isolated Dependencies)

### 1. Clone the Repository
```bash
git clone -b React-Vite https://github.com/ZarKoTroVisk/CloudComputingStepmother1.git
cd CloudComputingStepmother1
```

### 2. Isolate & Run the Flask Backend (`http://localhost:5000`)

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

#### Option B: Conda Environment via `conda.yml`
```bash
# 1. Create the isolated Conda environment from YAML
conda env create --file=conda.yml

# 2. Activate the environment
conda activate checkyospecs

# 3. Start the Flask API server
python backend/app.py
```

### 3. Install & Run the React + Vite Frontend (`http://localhost:5173`)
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
3. Click **Deploy**.

### Option B: Deploy via Vercel CLI
```bash
cd CloudComputingStepmother1
npx vercel
# For production deployment:
npx vercel --prod
```

> **Note on Serverless State:** Because `backend/data.py` stores `GAMES` and `USERS` in in-memory Python dictionaries (no external database per course requirements), read queries and demo credentials work permanently on Vercel, while runtime registrations or admin CRUD edits persist only while a serverless instance stays warm and reset on cold starts.

---

## Demo Credentials
- **Admin:** `admin@checkyospecs.io` / `password123`
- **User:** `user@checkyospecs.io` / `password123`

## Group 4 Members
- Farrell Jeremiah Nusah (103012440009)
- Putu Argya Deriandra (103012440010)
- Hafizh Azrial (103012440017)
- Muhammad Hadyan Ghossan Susilo (103012440008)
