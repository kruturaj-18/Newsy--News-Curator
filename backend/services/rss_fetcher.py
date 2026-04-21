"""
Newsy — RSS Fetcher Service
Fetches articles from public RSS feeds. No tracking. No analytics.
"""
import feedparser
from datetime import datetime, timezone, timedelta
from config import MAX_ARTICLE_AGE_HOURS, FETCH_TIMEOUT
from typing import Optional
import hashlib
import time


def fetch_feed(url: str, timeout: int = FETCH_TIMEOUT) -> list[dict]:
    """
    Fetch and parse a single RSS/Atom feed.
    Returns a list of article dicts with standardized fields.
    """
    try:
        feed = feedparser.parse(url, request_headers={"User-Agent": "Newsy/1.0 (privacy-first news curator)"})
        
        if feed.bozo and not feed.entries:
            return []
        
        articles = []
        for entry in feed.entries:
            article = {
                "title": entry.get("title", "").strip(),
                "link": entry.get("link", ""),
                "summary": _clean_summary(entry.get("summary", entry.get("description", ""))),
                "published": _parse_date(entry),
                "source_name": feed.feed.get("title", "Unknown"),
                "source_url": url,
                "article_hash": _hash_article(entry.get("title", ""), entry.get("link", "")),
            }
            
            if article["title"] and article["link"]:
                articles.append(article)
        
        return articles
    
    except Exception:
        return []


def fetch_multiple_feeds(urls: list[str]) -> list[dict]:
    """
    Fetch multiple RSS feeds and return a merged, deduplicated list.
    Articles older than MAX_ARTICLE_AGE_HOURS are excluded.
    """
    all_articles = []
    seen_hashes = set()
    
    for url in urls:
        articles = fetch_feed(url)
        for article in articles:
            if article["article_hash"] not in seen_hashes:
                seen_hashes.add(article["article_hash"])
                all_articles.append(article)
    
    # Filter by age
    cutoff = datetime.now(timezone.utc) - timedelta(hours=MAX_ARTICLE_AGE_HOURS)
    recent = []
    for article in all_articles:
        try:
            pub_date = datetime.fromisoformat(article["published"])
            if pub_date.tzinfo is None:
                pub_date = pub_date.replace(tzinfo=timezone.utc)
            if pub_date >= cutoff:
                recent.append(article)
        except (ValueError, TypeError):
            # If we can't parse the date, include it (benefit of the doubt)
            recent.append(article)
    
    # Sort by date, newest first
    recent.sort(key=lambda a: a["published"], reverse=True)
    
    return recent


def _clean_summary(raw: str) -> str:
    """Strip HTML tags and truncate summary."""
    import re
    clean = re.sub(r'<[^>]+>', '', raw)
    clean = clean.strip()
    # Truncate to ~200 chars
    if len(clean) > 200:
        clean = clean[:197] + "..."
    return clean


def _parse_date(entry) -> str:
    """Extract and normalize the publication date."""
    # Try structured date first
    if hasattr(entry, 'published_parsed') and entry.published_parsed:
        try:
            dt = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
            return dt.isoformat()
        except Exception:
            pass
    
    if hasattr(entry, 'updated_parsed') and entry.updated_parsed:
        try:
            dt = datetime(*entry.updated_parsed[:6], tzinfo=timezone.utc)
            return dt.isoformat()
        except Exception:
            pass
    
    # Fallback to current time
    return datetime.now(timezone.utc).isoformat()


def _hash_article(title: str, link: str) -> str:
    """Create a unique hash for deduplication."""
    content = f"{title.lower().strip()}{link.lower().strip()}"
    return hashlib.md5(content.encode()).hexdigest()
