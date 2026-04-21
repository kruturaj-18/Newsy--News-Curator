"""
Newsy — Database Layer
SQLite with encrypted preferences. Minimal data. Maximum privacy.
"""
import sqlite3
import os
from contextlib import contextmanager
from config import DATABASE_PATH


def init_db():
    """Initialize the SQLite database with minimal schema."""
    os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)
    
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS subscribers (
                id TEXT PRIMARY KEY,
                email_hash TEXT UNIQUE NOT NULL,
                interests_encrypted TEXT NOT NULL,
                sources TEXT NOT NULL,
                frequency TEXT DEFAULT 'daily',
                format TEXT DEFAULT 'html',
                timezone TEXT DEFAULT 'UTC',
                created_at TEXT NOT NULL,
                salt TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sources (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                url TEXT NOT NULL,
                category TEXT NOT NULL,
                is_default INTEGER DEFAULT 0
            );

            CREATE INDEX IF NOT EXISTS idx_subscribers_email_hash 
            ON subscribers(email_hash);
        """)
        conn.commit()


@contextmanager
def get_db():
    """Context manager for database connections."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


# ─── Subscriber Operations ───

def create_subscriber(sub_id, email_hash, interests_encrypted, sources_json, 
                      frequency, fmt, timezone, salt, created_at):
    """Insert a new subscriber."""
    with get_db() as conn:
        conn.execute(
            """INSERT INTO subscribers 
               (id, email_hash, interests_encrypted, sources, frequency, format, timezone, created_at, salt)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (sub_id, email_hash, interests_encrypted, sources_json, 
             frequency, fmt, timezone, created_at, salt)
        )
        conn.commit()


def get_subscriber_by_id(sub_id):
    """Fetch a subscriber by their ID."""
    with get_db() as conn:
        row = conn.execute("SELECT * FROM subscribers WHERE id = ?", (sub_id,)).fetchone()
        return dict(row) if row else None


def get_subscriber_by_email_hash(email_hash):
    """Fetch a subscriber by their email hash."""
    with get_db() as conn:
        row = conn.execute("SELECT * FROM subscribers WHERE email_hash = ?", (email_hash,)).fetchone()
        return dict(row) if row else None


def update_subscriber(sub_id, **fields):
    """Update subscriber fields."""
    allowed = {'interests_encrypted', 'sources', 'frequency', 'format', 'timezone'}
    updates = {k: v for k, v in fields.items() if k in allowed and v is not None}
    
    if not updates:
        return False
    
    set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
    values = list(updates.values()) + [sub_id]
    
    with get_db() as conn:
        conn.execute(f"UPDATE subscribers SET {set_clause} WHERE id = ?", values)
        conn.commit()
    return True


def delete_subscriber(sub_id):
    """Permanently delete a subscriber and all their data."""
    with get_db() as conn:
        conn.execute("DELETE FROM subscribers WHERE id = ?", (sub_id,))
        conn.commit()


def get_all_subscribers():
    """Fetch all subscribers (for digest generation)."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM subscribers").fetchall()
        return [dict(row) for row in rows]


# ─── Source Operations ───

def seed_default_sources(sources):
    """Seed the database with default RSS sources."""
    with get_db() as conn:
        for source in sources:
            conn.execute(
                """INSERT OR IGNORE INTO sources (id, name, url, category, is_default)
                   VALUES (?, ?, ?, ?, 1)""",
                (source["id"], source["name"], source["url"], source["category"])
            )
        conn.commit()


def get_all_sources():
    """Fetch all available sources."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM sources ORDER BY category, name").fetchall()
        return [dict(row) for row in rows]
