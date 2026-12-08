import json
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.internship_listing import InternshipListing

router = APIRouter()


@router.get("/api/public/internship-listings")
def public_internship_listings(db: Annotated[Session, Depends(get_db)]) -> list[dict]:
    items = db.scalars(
        select(InternshipListing)
        .where(InternshipListing.status != "archived")
        .order_by(InternshipListing.display_order, InternshipListing.created_at)
    ).all()
    return [
        {
            "id": item.id,
            "companyName": item.company_name,
            "role": item.role,
            "logo": item.logo,
            "duration": item.duration,
            "location": item.location,
            "domain": item.domain,
            "status": item.status,
            "detailedInfo": json.loads(item.detailed_info) if item.detailed_info else None,
        }
        for item in items
    ]


@router.get("/api/admin/internship-listings")
def list_internship_listings(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> list[dict]:
    _ = current_admin
    items = db.scalars(
        select(InternshipListing).order_by(InternshipListing.display_order, InternshipListing.created_at)
    ).all()
    return [
        {
            "id": item.id,
            "companyName": item.company_name,
            "role": item.role,
            "logo": item.logo,
            "duration": item.duration,
            "location": item.location,
            "domain": item.domain,
            "status": item.status,
            "detailedInfo": json.loads(item.detailed_info) if item.detailed_info else None,
            "displayOrder": item.display_order,
        }
        for item in items
    ]


@router.post("/api/admin/internship-listings")
def create_internship_listing(
    payload: dict,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> dict:
    _ = current_admin
    max_order = db.scalar(select(func.coalesce(func.max(InternshipListing.display_order), 0)))
    listing = InternshipListing(
        id=payload.get("id", ""),
        company_name=payload.get("companyName", ""),
        role=payload.get("role", ""),
        logo=payload.get("logo", ""),
        duration=payload.get("duration", "8 Weeks"),
        location=payload.get("location", "Remote"),
        domain=payload.get("domain", "Design"),
        status=payload.get("status", "New"),
        detailed_info=json.dumps(payload.get("detailedInfo")) if payload.get("detailedInfo") else None,
        display_order=max_order + 1,
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return {
        "id": listing.id,
        "companyName": listing.company_name,
        "role": listing.role,
        "logo": listing.logo,
        "duration": listing.duration,
        "location": listing.location,
        "domain": listing.domain,
        "status": listing.status,
        "detailedInfo": json.loads(listing.detailed_info) if listing.detailed_info else None,
        "displayOrder": listing.display_order,
    }


@router.put("/api/admin/internship-listings/{listing_id}")
def update_internship_listing(
    listing_id: str,
    payload: dict,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> dict:
    _ = current_admin
    listing = db.scalar(
        select(InternshipListing).where(InternshipListing.id == listing_id)
    )
    if not listing:
        raise HTTPException(status_code=404, detail="Internship listing not found")
    listing.company_name = payload.get("companyName", listing.company_name)
    listing.role = payload.get("role", listing.role)
    listing.logo = payload.get("logo", listing.logo)
    listing.duration = payload.get("duration", listing.duration)
    listing.location = payload.get("location", listing.location)
    listing.domain = payload.get("domain", listing.domain)
    listing.status = payload.get("status", listing.status)
    if "detailedInfo" in payload:
        listing.detailed_info = json.dumps(payload["detailedInfo"]) if payload["detailedInfo"] else None
    db.commit()
    db.refresh(listing)
    return {
        "id": listing.id,
        "companyName": listing.company_name,
        "role": listing.role,
        "logo": listing.logo,
        "duration": listing.duration,
        "location": listing.location,
        "domain": listing.domain,
        "status": listing.status,
        "detailedInfo": json.loads(listing.detailed_info) if listing.detailed_info else None,
        "displayOrder": listing.display_order,
    }


@router.delete("/api/admin/internship-listings/{listing_id}")
def delete_internship_listing(
    listing_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> dict:
    _ = current_admin
    listing = db.scalar(
        select(InternshipListing).where(InternshipListing.id == listing_id)
    )
    if not listing:
        raise HTTPException(status_code=404, detail="Internship listing not found")
    db.delete(listing)
    db.commit()
    return {"ok": True}


@router.put("/api/admin/internship-listings/reorder")
def reorder_internship_listings(
    items: list[dict],
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> dict:
    _ = current_admin
    for item in items:
        listing = db.scalar(
            select(InternshipListing).where(InternshipListing.id == item["id"])
        )
        if listing:
            listing.display_order = item.get("order", 0)
    db.commit()
    return {"ok": True}


@router.post("/api/admin/internship-listings/upload-logo")
async def upload_internship_logo(
    file: UploadFile = File(...),
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> dict:
    _ = current_admin
    import os
    upload_dir = os.path.join("uploads", "internship-logos")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename or "logo.png")
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    return {"image_url": f"/uploads/internship-logos/{file.filename}"}