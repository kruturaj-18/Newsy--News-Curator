"""
Newsy — Digest Routes
Generate and preview your news digest. No logs kept.
"""
import json
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException

from models import DigestResponse, ArticleResponse
from database import get_subscriber_by_id
from services.crypto_service import decrypt_interests
from services.rss_fetcher import fetch_multiple_feeds
from services.article_filter import filter_articles
from services.email_composer import compose_digest_html, compose_digest_plaintext
from config import DEFAULT_SOURCES

router = APIRouter(prefix="/api/digest", tags=["Digest"])


def _resolve_source_urls(source_ids: list[str]) -> list[str]:
    """Convert source IDs to their RSS feed URLs."""
    source_map = {s["id"]: s["url"] for s in DEFAULT_SOURCES}
    urls = []
    for sid in source_ids:
        if sid in source_map:
            urls.append(source_map[sid])
        elif sid.startswith("http"):
            # Custom RSS URL stored directly
            urls.append(sid)
    return urls


@router.post("/preview/{subscriber_id}", response_model=DigestResponse)
async def preview_digest(subscriber_id: str):
    """
    Generate a digest preview without sending an email.
    Fetches live RSS data, filters by interests, returns top 5 articles.
    """
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found.")
    
    # Decrypt interests
    interests = decrypt_interests(sub["interests_encrypted"], sub["salt"])
    sources = json.loads(sub["sources"])
    
    # Fetch RSS feeds
    source_urls = _resolve_source_urls(sources)
    if not source_urls:
        raise HTTPException(status_code=400, detail="No valid sources configured.")
    
    all_articles = fetch_multiple_feeds(source_urls)
    
    # Filter by interests
    filtered = filter_articles(all_articles, interests)
    
    # Build response
    article_responses = [
        ArticleResponse(
            title=a["title"],
            summary=a.get("summary", ""),
            source_name=a.get("source_name", "Unknown"),
            source_url=a.get("source_url", ""),
            published=a.get("published", ""),
            link=a["link"],
            relevance_score=a.get("relevance_score", 0.0),
        )
        for a in filtered
    ]
    
    return DigestResponse(
        articles=article_responses,
        interests=interests,
        generated_at=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/email-preview/{subscriber_id}")
async def email_preview(subscriber_id: str, format: str = "html"):
    """
    Generate the actual email content as it would be sent.
    Returns raw HTML or plaintext — no tracking elements included.
    """
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found.")
    
    interests = decrypt_interests(sub["interests_encrypted"], sub["salt"])
    sources = json.loads(sub["sources"])
    
    source_urls = _resolve_source_urls(sources)
    all_articles = fetch_multiple_feeds(source_urls)
    filtered = filter_articles(all_articles, interests)
    
    if format == "text":
        content = compose_digest_plaintext(filtered, interests)
        return {"format": "text", "content": content}
    else:
        content = compose_digest_html(filtered, interests)
        return {"format": "html", "content": content}


@router.get("/sources")
async def list_sources():
    """List all available default RSS sources."""
    return DEFAULT_SOURCES
