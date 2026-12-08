import os
import json
import uuid
from typing import Annotated, Dict, List

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.startup_event import StartupEvent
from app.models.page_section import PageSection
from app.schemas.startup_event import (
    StartupEventCreate,
    StartupEventResponse,
    StartupEventUpdate,
)

router = APIRouter(tags=["startup-events"])


class ReorderItem(BaseModel):
    id: int
    order: int


class CollageData(BaseModel):
    main: str | None = None
    card1: str | None = None
    card2: str | None = None
    card3: str | None = None


@router.get("/api/public/startup-events-list", response_model=List[StartupEventResponse])
def get_public_startup_events_list(db: Annotated[Session, Depends(get_db)]) -> List[StartupEvent]:
    return list(db.scalars(select(StartupEvent).order_by(StartupEvent.display_order, StartupEvent.id)))


@router.get("/api/public/startup-events-collage")
def get_public_startup_events_collage(db: Annotated[Session, Depends(get_db)]) -> Dict:
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == "startup-events",
            PageSection.section_key == "collage",
        )
    )
    if not section or not section.content:
        return {"main": None, "card1": None, "card2": None, "card3": None}
    try:
        return json.loads(section.content)
    except Exception:
        return {"main": None, "card1": None, "card2": None, "card3": None}


@router.get("/api/admin/startup-events", response_model=List[StartupEventResponse])
def get_admin_startup_events(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> List[StartupEvent]:
    _ = current_admin
    return list(db.scalars(select(StartupEvent).order_by(StartupEvent.display_order, StartupEvent.id)))


@router.get("/api/admin/startup-events/collage")
def get_admin_startup_events_collage(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Dict:
    _ = current_admin
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == "startup-events",
            PageSection.section_key == "collage",
        )
    )
    if not section or not section.content:
        return {"main": None, "card1": None, "card2": None, "card3": None}
    try:
        return json.loads(section.content)
    except Exception:
        return {"main": None, "card1": None, "card2": None, "card3": None}


@router.put("/api/admin/startup-events/collage")
def update_admin_startup_events_collage(
    data: CollageData,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Dict:
    _ = current_admin
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == "startup-events",
            PageSection.section_key == "collage",
        )
    )
    content_json = json.dumps(data.model_dump())
    if section is None:
        section = PageSection(
            page="startup-events",
            section_key="collage",
            title="Hero Collage Images",
            content=content_json,
        )
        db.add(section)
    else:
        section.content = content_json
    db.commit()
    return data.model_dump()


# IMPORTANT: Specific routes (/reorder, /upload-image) MUST come BEFORE /{item_id}
@router.put("/api/admin/startup-events/reorder", status_code=status.HTTP_200_OK)
def reorder_startup_events(
    items: List[ReorderItem],
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Dict[str, str]:
    _ = current_admin
    for item in items:
        event = db.get(StartupEvent, item.id)
        if event:
            event.display_order = item.order
    db.commit()
    return {"status": "success"}


@router.post("/api/admin/startup-events/upload-image")
def upload_startup_event_image(
    file: UploadFile = File(...),
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> Dict[str, str]:
    _ = current_admin

    upload_dir = os.path.join("uploads", "startup-events")
    os.makedirs(upload_dir, exist_ok=True)

    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(upload_dir, unique_filename)

    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())

    relative_path = f"api/public/media/startup-events/{unique_filename}"
    return {"image_url": relative_path}


@router.post("/api/admin/startup-events", response_model=StartupEventResponse, status_code=status.HTTP_201_CREATED)
def create_startup_event(
    event_data: StartupEventCreate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> StartupEvent:
    _ = current_admin
    event = StartupEvent(**event_data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.put("/api/admin/startup-events/{event_id}", response_model=StartupEventResponse)
def update_startup_event(
    event_id: int,
    event_data: StartupEventUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> StartupEvent:
    _ = current_admin
    event = db.get(StartupEvent, event_id)
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup event not found",
        )

    for field, value in event_data.model_dump(exclude_unset=True).items():
        setattr(event, field, value)

    db.commit()
    db.refresh(event)
    return event


@router.delete("/api/admin/startup-events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_startup_event(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Response:
    _ = current_admin
    event = db.get(StartupEvent, event_id)
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup event not found",
        )

    db.delete(event)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
