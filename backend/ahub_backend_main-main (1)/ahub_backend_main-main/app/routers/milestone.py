from typing import Annotated, List, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.milestone import Milestone
from app.schemas.milestone import (
    MilestoneCreate,
    MilestoneResponse,
    MilestoneUpdate,
)

router = APIRouter(tags=["milestones"])


class ReorderItem(BaseModel):
    id: int
    order: int


@router.get("/api/public/milestones", response_model=List[MilestoneResponse])
def get_public_milestones(db: Annotated[Session, Depends(get_db)]) -> List[Milestone]:
    return list(db.scalars(select(Milestone).order_by(Milestone.display_order, Milestone.id)))


@router.get("/api/admin/milestones", response_model=List[MilestoneResponse])
def get_admin_milestones(
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> List[Milestone]:
    _ = current_admin
    return list(db.scalars(select(Milestone).order_by(Milestone.display_order, Milestone.id)))


@router.post("/api/admin/milestones", response_model=MilestoneResponse, status_code=status.HTTP_201_CREATED)
def create_milestone(
    milestone_data: MilestoneCreate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Milestone:
    _ = current_admin
    milestone = Milestone(**milestone_data.model_dump())
    db.add(milestone)
    db.commit()
    db.refresh(milestone)
    return milestone


@router.put("/api/admin/milestones/{milestone_id}", response_model=MilestoneResponse)
def update_milestone(
    milestone_id: int,
    milestone_data: MilestoneUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Milestone:
    _ = current_admin
    milestone = db.get(Milestone, milestone_id)
    if milestone is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found",
        )

    for field, value in milestone_data.model_dump(exclude_unset=True).items():
        setattr(milestone, field, value)

    db.commit()
    db.refresh(milestone)
    return milestone


@router.delete("/api/admin/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_milestone(
    milestone_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Response:
    _ = current_admin
    milestone = db.get(Milestone, milestone_id)
    if milestone is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found",
        )

    db.delete(milestone)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/api/admin/milestones/reorder", status_code=status.HTTP_200_OK)
def reorder_milestones(
    items: List[ReorderItem],
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> Dict[str, str]:
    _ = current_admin
    for item in items:
        milestone = db.get(Milestone, item.id)
        if milestone:
            milestone.display_order = item.order
    db.commit()
    return {"status": "success"}
