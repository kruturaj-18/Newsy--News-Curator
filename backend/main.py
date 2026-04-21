"""
Newsy — FastAPI Backend
Privacy-first. Stateless. Logless. Zero compromise.

Run with: uvicorn main:app --reload
Docs at: http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CORS_ORIGINS, DEFAULT_SOURCES, HOST, PORT, DEBUG
from database import init_db, seed_default_sources
from routers import subscribers, digest, privacy

# ─── App ───
app = FastAPI(
    title="Newsy API",
    description="Privacy-first news curation. Your interests, your sources, zero profiling.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url=None,  # No extra endpoints
)

# ─── CORS ───
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ───
app.include_router(subscribers.router)
app.include_router(digest.router)
app.include_router(privacy.router)


# ─── Startup ───
@app.on_event("startup")
async def startup():
    """Initialize database and seed default sources."""
    init_db()
    seed_default_sources(DEFAULT_SOURCES)


# ─── Health ───
@app.get("/", tags=["Health"])
async def root():
    return {
        "name": "Newsy",
        "tagline": "Your daily news. Your interests. Zero profiling.",
        "status": "running",
        "privacy": "No logs. No tracking. No third-party APIs.",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}


# ─── Run ───
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=HOST, port=PORT, reload=DEBUG)
