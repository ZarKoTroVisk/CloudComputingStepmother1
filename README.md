# CheckYoSpecs — CloudComputingStepmother1

**CAK3EAB3 — Distributed and Cloud Computing (Group 4, Telkom University)**

## Structure
- `backend/app.py` — Flask REST API using environment-based configuration (`Config`)
- `backend/config.py` — Loads development/production configuration from `.env` (`python-dotenv`)
- `backend/.env.example` — Documented environment variable template (Twelve-Factor: **Config**)
- `backend/environment.yml` — Conda dependency manifest (Twelve-Factor: **Dependencies**)
- `backend/requirements.txt` — Pinned pip dependency manifest
- `backend/data.py` — In-memory `HARDWARE_SPECS`, `GAMES` (`G01`–`G10`), and env-configured `USERS`
- `frontend/` — HTML/CSS/JS views (`index.html`, `profiles.html`, `login.html`, `register.html`, `admin.html`)

## Twelve-Factor App Implementation (Assignment 13 — Q3)
1. **Codebase:** Single codebase tracked in Git on GitHub with clean `.gitignore` (excluding `.env`, `venv/`, and `__pycache__/`). The exact same code deploys to development or production without code changes.
2. **Dependencies:** Explicitly declared and isolated via Conda (`backend/environment.yml`) and pinned pip versions (`backend/requirements.txt`).
3. **Config (Development Configuration):** All environment-specific settings (`APP_ENV`, `FLASK_HOST`, `FLASK_PORT`, `FLASK_DEBUG`, `CORS_ORIGINS`, `DEFAULT_PAGE_LIMIT`, and demo auth credentials) are stored in `backend/.env` (templated by `backend/.env.example`) and loaded via `backend/config.py`.

## Quick Start (Using Conda — Recommended)
1. **Create & activate the isolated Conda environment:**
   ```bash
   cd backend
   conda env create --file=environment.yml
   conda env list
   conda activate checkyospecs
   ```
2. **Configure development environment variables:**
   ```bash
   copy .env.example .env
   ```
3. **Run the Flask Backend:**
   ```bash
   python app.py
   ```
   Verify config is active at `http://localhost:5000/api/health`.
4. **Run the Frontend (in a second terminal):**
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   Open `http://localhost:8000` in your browser.

*(Alternative without Conda: `py -m pip install -r backend/requirements.txt` then `py backend/app.py`.)*

## Demo Credentials (Default `.env.example`)
- **Admin:** `admin@checkyospecs.io` / `password123`
- **User:** `user@checkyospecs.io` / `password123`

## Group 4 Members
- Farrell Jeremiah Nusah (103012440009)
- Putu Argya Deriandra (103012440010)
- Hafizh Azrial (103012440017)
- Muhammad Hadyan Ghossan Susilo (103012440008)
