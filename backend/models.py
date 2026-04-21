"""
Newsy — Pydantic Models
Request/response schemas for the API.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ─── Request Models ───

class SubscribeRequest(BaseModel):
    email: str = Field(..., description="User's email address")
    interests: list[str] = Field(..., description="List of interest topics")
    sources: list[str] = Field(..., description="List of source IDs")
    frequency: str = Field(default="daily", description="Delivery frequency: daily, weekly, instant")
    format: str = Field(default="html", description="Email format: html, text, markdown")
    timezone: str = Field(default="UTC", description="User's timezone")


class UpdateSubscriberRequest(BaseModel):
    interests: Optional[list[str]] = None
    sources: Optional[list[str]] = None
    frequency: Optional[str] = None
    format: Optional[str] = None
    timezone: Optional[str] = None


class FeedbackRequest(BaseModel):
    article_hash: str
    signal: str = Field(..., description="thumbs_up, thumbs_down, or mute_source")


class CustomSourceRequest(BaseModel):
    url: str = Field(..., description="RSS/Atom feed URL")
    name: Optional[str] = None


# ─── Response Models ───

class SubscriberResponse(BaseModel):
    id: str
    interests: list[str]
    sources: list[str]
    frequency: str
    format: str
    timezone: str
    created_at: str


class ArticleResponse(BaseModel):
    title: str
    summary: str
    source_name: str
    source_url: str
    published: str
    link: str
    relevance_score: float = 0.0


class DigestResponse(BaseModel):
    articles: list[ArticleResponse]
    interests: list[str]
    generated_at: str


class PrivacyExportResponse(BaseModel):
    email_hash: str
    interests_encrypted: str
    sources: list[str]
    frequency: str
    format: str
    timezone: str
    created_at: str
    note: str = "This is everything we store. Nothing else exists."


class SourceResponse(BaseModel):
    id: str
    name: str
    category: str
    url: str


class StatusResponse(BaseModel):
    status: str
    message: str
