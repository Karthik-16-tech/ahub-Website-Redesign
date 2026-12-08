from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.roadmap import Roadmap
from app.schemas.roadmap import (
    RoadmapResponse,
    RoadmapUpdate,
)

router = APIRouter(tags=["roadmap"])


@router.get("/api/public/roadmap", response_model=List[RoadmapResponse])
def get_public_roadmap(db: Annotated[Session, Depends(get_db)]):
    items = db.execute(select(Roadmap)).scalars().all()
    return items


@router.get("/api/admin/roadmap", response_model=List[RoadmapResponse])
def get_admin_roadmap(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
):
    _ = current_admin
    items = db.execute(select(Roadmap)).scalars().all()
    return items


@router.put("/api/admin/roadmap/{roadmap_id}", response_model=RoadmapResponse)
def update_roadmap(
    roadmap_id: int,
    roadmap_data: RoadmapUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Roadmap:
    _ = current_admin
    roadmap = db.get(Roadmap, roadmap_id)
    if roadmap is None:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    for field, value in roadmap_data.model_dump(exclude_unset=True).items():
        setattr(roadmap, field, value)
    db.commit()
    db.refresh(roadmap)
    return roadmap
