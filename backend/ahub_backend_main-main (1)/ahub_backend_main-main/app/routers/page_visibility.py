from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.page_visibility import PageVisibility
from app.schemas.page_visibility import PageVisibilityResponse, PageVisibilityUpdate

router = APIRouter(tags=["page-visibility"])

# All known page keys — auto-seeded on first GET request
DEFAULT_PAGES: list[str] = [
    "approach_vision_roadmap",
    "approach_operational_model",
    "aspire_startup_portfolio",
    "aspire_infrastructure",
    "aspire_partners",
    "aspire_startup_events",
    "associate_join_us",
    "associate_pitch_to_us",
    "associate_startup_funding",
    "achieve_impact",
    "achieve_rewards",
    "achieve_reports",
    "announcement_press",
    "announcement_case_studies",
    "announcement_events_calendar",
    "announcement_startup_blogs",
    "announcement_event_registration",
    "announcement_startup_registration",
    "announcement_internship_registration",
    "about_mentors",
    "about_board",
    "about_team",
]


def _ensure_seeded(db: Session) -> None:
    """Insert any missing page keys with is_visible=True."""
    existing_keys = set(
        db.scalars(select(PageVisibility.page_key)).all()
    )
    new_rows = [
        PageVisibility(page_key=key, is_visible=True)
        for key in DEFAULT_PAGES
        if key not in existing_keys
    ]
    if new_rows:
        db.add_all(new_rows)
        db.commit()


@router.get(
    "/api/public/page-visibility",
    response_model=list[PageVisibilityResponse],
)
def get_page_visibility(
    db: Annotated[Session, Depends(get_db)],
) -> list[PageVisibility]:
    """Public endpoint — returns all page visibility flags."""
    _ensure_seeded(db)
    return list(db.scalars(select(PageVisibility).order_by(PageVisibility.page_key)).all())


@router.put(
    "/api/v1/page-visibility/{page_key}",
    response_model=PageVisibilityResponse,
)
def update_page_visibility(
    page_key: str,
    body: PageVisibilityUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> PageVisibility:
    """Admin-only — toggle visibility for a specific page."""
    _ = current_admin
    row = db.scalar(
        select(PageVisibility).where(PageVisibility.page_key == page_key)
    )
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Page key '{page_key}' not found",
        )
    row.is_visible = body.is_visible
    db.commit()
    db.refresh(row)
    return row
