# Newsy

**Your daily news. Your interests. Zero profiling.**

AI-filtered news from sources you trust. Delivered daily. No tracking, no profiling, no data selling.

---

## Quick Start

### Frontend (React + Vite)

```bash
npm install
npm run dev
# → http://localhost:5173
```

### Backend (FastAPI + Python)

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
# → http://localhost:8000
# → API docs: http://localhost:8000/docs
```

---

## Privacy Pledge

- ✅ Email hashed (SHA-256 with per-user salt)
- ✅ Interests encrypted (AES-256 via Fernet)
- ✅ No tracking pixels in emails
- ✅ Direct links only — no click wrappers
- ✅ One-click deletion — permanent wipe

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Styling | Vanilla CSS (glassmorphism, dark theme) |
| Backend | FastAPI (Python) |
| RSS | feedparser |
| Encryption | cryptography (Fernet/AES-256) |
| Database | SQLite |
