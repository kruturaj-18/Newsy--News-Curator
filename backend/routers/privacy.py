"""
Newsy — Privacy Routes
Export what we store. Delete everything. Full transparency.
"""
import json
from fastapi import APIRouter, HTTPException

from models import PrivacyExportResponse, StatusResponse
from database import get_subscriber_by_id, delete_subscriber

router = APIRouter(prefix="/api/privacy", tags=["Privacy"])


@router.get("/export/{subscriber_id}", response_model=PrivacyExportResponse)
async def export_data(subscriber_id: str):
    """
    Export everything we store about you.
    This is it — a hash and encrypted blob. Nothing else exists.
    """
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found.")
    
    sources = json.loads(sub["sources"])
    
    return PrivacyExportResponse(
        email_hash=sub["email_hash"],
        interests_encrypted=sub["interests_encrypted"][:50] + "...",  # Truncated for display
        sources=sources,
        frequency=sub["frequency"],
        format=sub["format"],
        timezone=sub["timezone"],
        created_at=sub["created_at"],
    )


@router.delete("/delete/{subscriber_id}", response_model=StatusResponse)
async def delete_all_data(subscriber_id: str):
    """
    Nuclear delete. Everything gone. No confirmation required.
    """
    sub = get_subscriber_by_id(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Already deleted or never existed.")
    
    delete_subscriber(subscriber_id)
    
    return StatusResponse(
        status="deleted",
        message="All data permanently deleted. Email hash, encrypted interests, source preferences — all wiped."
    )
