from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.vision_mission import VisionMission
from app.schemas.vision_mission import (
    VisionMissionCreate,
    VisionMissionResponse,
    VisionMissionUpdate,
)

router = APIRouter(tags=["vision-mission"])


@router.get("/api/public/vision-mission", response_model=List[VisionMissionResponse])
def get_public_vision_mission(db: Annotated[Session, Depends(get_db)]) -> List[VisionMission]:
    return list(db.scalars(select(VisionMission).order_by(VisionMission.display_order, VisionMission.id)))


@router.get("/api/admin/vision-mission", response_model=List[VisionMissionResponse])
def get_admin_vision_mission(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> List[VisionMission]:
    _ = current_admin
    return list(db.scalars(select(VisionMission).order_by(VisionMission.display_order, VisionMission.id)))


@router.put("/api/admin/vision-mission/{item_id}", response_model=VisionMissionResponse)
def update_vision_mission(
    item_id: int,
    item_data: VisionMissionUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> VisionMission:
    _ = current_admin
    item = db.get(VisionMission, item_id)
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vision/Mission item not found",
        )

    for field, value in item_data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return item
