"""
Newsy — Article Filter Service
Keyword-based interest matching with TF-IDF scoring.
Designed to be swapped with a local LLM (Ollama) when available.
"""
import re
import math
from collections import Counter
from config import MAX_DIGEST_ARTICLES


def filter_articles(articles: list[dict], interests: list[str], 
                    max_articles: int = MAX_DIGEST_ARTICLES,
                    threshold: float = 0.1) -> list[dict]:
    """
    Filter and rank articles by relevance to user interests.
    
    Uses keyword matching + TF-IDF-inspired scoring.
    In production, swap this with Ollama/Mistral for semantic matching.
    """
    if not articles or not interests:
        return articles[:max_articles]
    
    # Prepare interest keywords
    interest_keywords = _extract_keywords(interests)
    
    scored_articles = []
    for article in articles:
        score = _score_article(article, interest_keywords, interests)
        article_copy = article.copy()
        article_copy["relevance_score"] = round(score, 3)
        scored_articles.append(article_copy)
    
    # Sort by relevance score (highest first)
    scored_articles.sort(key=lambda a: a["relevance_score"], reverse=True)
    
    # Filter by threshold and limit
    filtered = [a for a in scored_articles if a["relevance_score"] >= threshold]
    
    # If not enough pass threshold, take top articles anyway
    if len(filtered) < max_articles:
        filtered = scored_articles[:max_articles]
    
    return filtered[:max_articles]


def _extract_keywords(interests: list[str]) -> set[str]:
    """Extract individual keywords and keyphrases from interests."""
    keywords = set()
    for interest in interests:
        # Add the full phrase (lowered)
        phrase = interest.lower().strip()
        keywords.add(phrase)
        
        # Also add individual words (excluding stopwords)
        words = re.findall(r'\b[a-z]+\b', phrase)
        for word in words:
            if word not in STOPWORDS and len(word) > 2:
                keywords.add(word)
    
    return keywords


def _score_article(article: dict, keywords: set[str], interests: list[str]) -> float:
    """
    Score an article's relevance to user interests.
    
    Scoring factors:
    1. Exact phrase matches (weighted heavily)
    2. Individual keyword matches
    3. Title vs. summary weighting (title matches count more)
    """
    title = article.get("title", "").lower()
    summary = article.get("summary", "").lower()
    combined = f"{title} {summary}"
    
    score = 0.0
    
    # 1. Exact phrase matches (high weight)
    for interest in interests:
        phrase = interest.lower().strip()
        if phrase in title:
            score += 3.0  # Strong signal: exact match in title
        elif phrase in summary:
            score += 1.5  # Good signal: exact match in summary
    
    # 2. Individual keyword matches
    title_words = set(re.findall(r'\b[a-z]+\b', title))
    summary_words = set(re.findall(r'\b[a-z]+\b', summary))
    
    for keyword in keywords:
        if keyword in title_words:
            score += 1.0
        elif keyword in summary_words:
            score += 0.5
        # Partial match in combined text
        elif keyword in combined:
            score += 0.3
    
    # 3. Normalize by keyword count to avoid bias toward many interests
    if len(keywords) > 0:
        score = score / math.sqrt(len(keywords))
    
    return score


# Common English stopwords to ignore
STOPWORDS = {
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be',
    'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
    'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that',
    'these', 'those', 'not', 'no', 'nor', 'so', 'if', 'then', 'than',
    'too', 'very', 'just', 'about', 'also', 'more', 'most', 'some', 'any',
    'all', 'each', 'every', 'both', 'few', 'many', 'much', 'own', 'other',
    'such', 'only', 'same', 'its', 'new', 'now', 'old', 'see', 'way',
    'who', 'how', 'what', 'where', 'when', 'why', 'get', 'got', 'into',
    'over', 'after', 'before', 'between', 'out', 'up', 'down',
}
