# CloudComputingStepmother1

## Structure
- `backend/app.py` — Flask REST API (`http://localhost:5000`) with `flask-cors`
- `backend/data.py` — Hardcoded `HARDWARE_SPECS`, `GAMES` (`G01`–`G10`), and `USERS` dicts
- `frontend/index.html` + `app.js` — Main User Dashboard (clicking any game immediately updates FPS & spec comparison below)
- `frontend/login.html`, `register.html`, `auth.js` — Login & Register screens
- `frontend/admin.html` + `admin.js` — Admin CRUD Dashboard
- `frontend/styles.css` — Design System (`#1D356D`, `#52366F`, `#86396E`, `#C23E73`, `Inter`, `JetBrains Mono`)

## Quick Start
1. **Run the Flask Backend:**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
2. **Run the Frontend:**
   Open `frontend/index.html` directly in your browser, or serve it with:
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

## Demo Credentials
- **Admin:** `admin@checkyospecs.io` / `password123`
- **User:** `user@checkyospecs.io` / `password123`

Group 4 Members
Farrell Jeremiah Nusah (103012440009)
Putu Argya Deriandra (103012440010)
Hafizh Azrial (103012440017)
Muhammad Hadyan Ghossan Susilo (103012440008)