import os
import uuid
from typing import Annotated, Dict

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.page_section import PageSection

router = APIRouter(tags=["v1-content"])


# --- /api/v1/hero endpoint ---

@router.get("/api/v1/hero")
def get_hero(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == "home",
            PageSection.section_key == "hero",
        )
    )
    if section is None:
        return {"title": "", "content": "", "image_url": None}
    return {
        "id": section.id,
        "title": section.title,
        "content": section.content,
        "image_url": section.image_url,
    }


@router.put("/api/v1/hero")
def update_hero(
    title: Annotated[str, Form()] = "",
    content: Annotated[str, Form()] = "",
    file: UploadFile | None = None,
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> Dict:
    _ = current_admin
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == "home",
            PageSection.section_key == "hero",
        )
    )
    image_url = None
    if file:
        upload_dir = os.path.join("uploads", "hero")
        os.makedirs(upload_dir, exist_ok=True)
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(upload_dir, unique_filename)
        with open(file_path, "wb") as buffer:
            buffer.write(file.file.read())
        image_url = f"api/public/media/hero/{unique_filename}"

    if section is None:
        section = PageSection(
            page="home",
            section_key="hero",
            title=title,
            content=content,
            image_url=image_url,
        )
        db.add(section)
    else:
        section.title = title
        section.content = content
        if image_url:
            section.image_url = image_url

    db.commit()
    db.refresh(section)
    return {"id": section.id, "title": section.title, "content": section.content, "image_url": section.image_url}


# --- /api/v1/awards stubs ---

@router.get("/api/v1/awards")
def get_awards() -> list:
    return []


@router.post("/api/v1/awards", status_code=201)
def create_award() -> dict:
    return {"id": 0, "title": "", "description": ""}


@router.put("/api/v1/awards/{award_id}")
def update_award(award_id: int) -> dict:
    return {"id": award_id}


@router.delete("/api/v1/awards/{award_id}", status_code=204)
def delete_award(award_id: int) -> None:
    return None


# --- /api/v1/statistics stubs ---

@router.get("/api/v1/statistics")
def get_statistics() -> list:
    return []


@router.post("/api/v1/statistics", status_code=201)
def create_statistic() -> dict:
    return {"id": 0, "label": "", "value": ""}


@router.put("/api/v1/statistics/{stat_id}")
def update_statistic(stat_id: int) -> dict:
    return {"id": stat_id}


# --- /api/v1/social-links stubs ---

@router.get("/api/v1/social-links")
def get_social_links() -> list:
    return []


@router.post("/api/v1/social-links", status_code=201)
def create_social_link() -> dict:
    return {"id": 0, "platform": "", "url": ""}


@router.put("/api/v1/social-links/{link_id}")
def update_social_link(link_id: int) -> dict:
    return {"id": link_id}


@router.delete("/api/v1/social-links/{link_id}", status_code=204)
def delete_social_link(link_id: int) -> None:
    return None


# --- /api/v1/media stubs ---

@router.get("/api/v1/media")
def get_media() -> list:
    return []


@router.post("/api/v1/media", status_code=201)
def upload_media(
    file: UploadFile = File(...),
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> Dict[str, str]:
    _ = current_admin

    # Save directory: uploads/events
    upload_dir = os.path.join("uploads", "events")
    os.makedirs(upload_dir, exist_ok=True)

    # Create unique filename
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(upload_dir, unique_filename)

    # Write file content
    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())

    relative_path = f"api/public/media/events/{unique_filename}"
    return {
        "id": "0",
        "url": relative_path,
        "image_url": relative_path,
        "file_url": relative_path,
        "path": relative_path
    }


@router.delete("/api/v1/media/{media_id}", status_code=204)
def delete_media(media_id: int) -> None:
    return None
