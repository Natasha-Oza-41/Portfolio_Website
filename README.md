# Natasha Oza — AI/ML Developer Portfolio

A full-stack personal portfolio website with a FastAPI backend, SQLite database, and admin dashboard.

## Quick Start

```bash
# 1. Activate venv
C:\venvs\portfolio\Scripts\activate

# 2. Install dependencies (already done)
pip install -r requirements.txt

# 3. Start the server
cd "C:\Users\natas\OneDrive\Desktop\Portfolio Website"
set PYTHONUTF8=1
C:\venvs\portfolio\Scripts\uvicorn app.main:app --reload --port 8090
```

Open **http://localhost:8090** — Portfolio
Open **http://localhost:8090/admin.html** — Admin Dashboard

## Default Admin Credentials

```
Username: admin
Password: portfolio2024
```

Change these in `.env` before going live.

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy (async), SQLite, Pydantic v2
- **Auth**: JWT (python-jose), passlib/bcrypt
- **Frontend**: Vanilla JS SPA, Inter font, CSS custom properties
- **Uploads**: multipart/form-data, stored in `uploads/`
