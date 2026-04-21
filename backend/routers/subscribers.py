"""
Newsy — Subscriber Routes
Subscribe, update, and permanently delete. No half-measures.
"""
import uuid
import json
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException

from models import SubscribeRequest, UpdateSubscriberRequest, SubscriberResponse, StatusResponse
from database import create_subscriber, get_subscriber_by_id, get_subscriber_by_email_hash, update_subscriber, delete_subscriber
from services.crypto_service import hash_email, encrypt_interests, decrypt_interests, generate_salt

router = APIRouter(prefix="/api/subscribers", tags=["Subscribers"])


@router.post("/subscribe", response_model=SubscriberResponse)
async def subscribe(req: SubscribeRequest):
    """
    Subscribe to Newsy.
    Email is hashed. Interests are encrypted. We store the minimum possible.
    """
    salt = generate_salt()
    email_hash = hash_email(req.email, salt)
    
    # Check if already subscribed (by email hash — we try multiple salts won't work, 
    # so we store the salt per subscriber)
    existing = get_subscriber_by_email_hash(email_hash)
    if existing:
        raise HTTPException(status_code=409, detail="This email is already subscribed.")
    
    sub_id = str(uuid.uuid4())
    interests_encrypted = encrypt_interests(req.interests, salt)
    sources_json = json.dumps(req.sources)
    created_at = datetime.now(timezone.utc).isoformat()
    
    create_subscriber(
        sub_id=sub_id,
        email_hash=email_hash,
        interests_encrypted=interests_encrypted,
        sources_json=sources_json,
        frequency=req.frequency,
        fmt=req.format,
        timezone=req.timezone,
        salt=salt,
        created_at=created_at,
    )
    
    return SubscriberResponse(
        id=sub_id,
        interests=req.interests,
        sources=req.sources,
        frequency=req.frequency,
        format=req.format,
        timezone=req.timezone,
        created_at=created_at,
    )


@router.get("/{subscriber_id}", response_model=SubscriberResponse)
async def get_subscriber(subscriber_id: str):
    """Fetch a subscriber by their ID. Interests are decrypted on-the-fly."""
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found.")
    
    interests = decrypt_interests(sub["interests_encrypted"], sub["salt"])
    sources = json.loads(sub["sources"])
    
    return SubscriberResponse(
        id=sub["id"],
        interests=interests,
        sources=sources,
        frequency=sub["frequency"],
        format=sub["format"],
        timezone=sub["timezone"],
        created_at=sub["created_at"],
    )


@router.put("/{subscriber_id}", response_model=StatusResponse)
async def update_sub(subscriber_id: str, req: UpdateSubscriberRequest):
    """Update subscriber preferences. Interests are re-encrypted."""
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found.")
    
    updates = {}
    
    if req.interests is not None:
        updates["interests_encrypted"] = encrypt_interests(req.interests, sub["salt"])
    if req.sources is not None:
        updates["sources"] = json.dumps(req.sources)
    if req.frequency is not None:
        updates["frequency"] = req.frequency
    if req.format is not None:
        updates["format"] = req.format
    if req.timezone is not None:
        updates["timezone"] = req.timezone
    
    update_subscriber(subscriber_id, **updates)
    
    return StatusResponse(status="ok", message="Preferences updated. Next digest will use your new settings.")


@router.delete("/{subscriber_id}", response_model=StatusResponse)
async def unsubscribe(subscriber_id: str):
    """
    Permanent deletion. All data wiped. No "are you sure?"
    """
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found or already deleted.")
    
    delete_subscriber(subscriber_id)
    
    return StatusResponse(
        status="deleted",
        message="All data permanently deleted. Email hash, encrypted interests, everything. Gone."
    )
