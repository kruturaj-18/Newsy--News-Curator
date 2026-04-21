"""
Newsy — Configuration
Privacy-first settings. No telemetry. No external calls.
"""
import os
import secrets

# ─── Server ───
HOST = os.getenv("NEWSY_HOST", "0.0.0.0")
PORT = int(os.getenv("NEWSY_PORT", "8000"))
DEBUG = os.getenv("NEWSY_DEBUG", "true").lower() == "true"

# ─── Database ───
DATABASE_PATH = os.path.join(os.path.dirname(__file__), "data", "newsy.db")

# ─── Encryption ───
# In production, set NEWSY_SECRET_KEY as an environment variable
SECRET_KEY = os.getenv("NEWSY_SECRET_KEY", secrets.token_hex(32))
SALT_LENGTH = 16

# ─── RSS Defaults ───
MAX_ARTICLE_AGE_HOURS = 48
MAX_DIGEST_ARTICLES = 5
FETCH_TIMEOUT = 10  # seconds

# ─── CORS ───
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

# ─── Default RSS Sources ───
DEFAULT_SOURCES = [
    {"id": "ars", "name": "Ars Technica", "category": "tech", "url": "https://feeds.arstechnica.com/arstechnica/index"},
    {"id": "wired", "name": "Wired", "category": "tech", "url": "https://www.wired.com/feed/rss"},
    {"id": "hn", "name": "Hacker News", "category": "tech", "url": "https://news.ycombinator.com/rss"},
    {"id": "verge", "name": "The Verge", "category": "tech", "url": "https://www.theverge.com/rss/index.xml"},
    {"id": "tch", "name": "TechCrunch", "category": "tech", "url": "https://techcrunch.com/feed/"},
    {"id": "nature", "name": "Nature", "category": "science", "url": "https://www.nature.com/nature.rss"},
    {"id": "scidaily", "name": "Science Daily", "category": "science", "url": "https://www.sciencedaily.com/rss/all.xml"},
    {"id": "newscientist", "name": "New Scientist", "category": "science", "url": "https://www.newscientist.com/feed/home"},
    {"id": "reuters", "name": "Reuters", "category": "business", "url": "https://www.reutersagency.com/feed/"},
    {"id": "ap", "name": "AP News", "category": "business", "url": "https://apnews.com/index.rss"},
    {"id": "bbc", "name": "BBC News", "category": "world", "url": "https://feeds.bbci.co.uk/news/rss.xml"},
    {"id": "guardian", "name": "The Guardian", "category": "world", "url": "https://www.theguardian.com/world/rss"},
    {"id": "aljazeera", "name": "Al Jazeera", "category": "world", "url": "https://www.aljazeera.com/xml/rss/all.xml"},
    {"id": "npr", "name": "NPR", "category": "world", "url": "https://feeds.npr.org/1001/rss.xml"},
]
