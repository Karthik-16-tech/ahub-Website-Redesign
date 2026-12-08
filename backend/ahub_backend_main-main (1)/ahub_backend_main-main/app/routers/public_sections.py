import json
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.page_section import PageSection
from app.models.vision_mission import VisionMission
from app.models.roadmap import Roadmap
from app.models.milestone import Milestone
from app.models.portfolio_company import PortfolioCompany
from app.models.mesh_network import MeshNetwork
from app.models.associated_with import AssociatedWith
from app.models.visitor import Visitor
from app.models.find_us_on import FindUsOn

router = APIRouter(tags=["public-sections"])


def get_section(db: Session, page: str, section_key: str) -> dict | None:
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == page,
            PageSection.section_key == section_key,
        )
    )
    if section is None:
        return None
    return {
        "id": section.id,
        "title": section.title,
        "content": section.content,
        "image_url": section.image_url,
    }


# Generic Admin Section GET & PUT
@router.get("/api/admin/sections/{page}/{section_key}")
def get_admin_section(page: str, section_key: str, db: Annotated[Session, Depends(get_db)]) -> dict:
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == page,
            PageSection.section_key == section_key,
        )
    )
    if section is None:
        return {"page": page, "section_key": section_key, "title": "", "content": "{}", "image_url": None}
    return {
        "id": section.id,
        "page": section.page,
        "section_key": section.section_key,
        "title": section.title,
        "content": section.content,
        "image_url": section.image_url,
    }


@router.put("/api/admin/sections/{page}/{section_key}")
def update_admin_section(
    page: str,
    section_key: str,
    payload: dict,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[Admin, Depends(get_current_admin)],
) -> dict:
    _ = current_admin
    section = db.scalar(
        select(PageSection).where(
            PageSection.page == page,
            PageSection.section_key == section_key,
        )
    )
    title = payload.get("title", "")
    content = payload.get("content", "{}")
    if not isinstance(content, str):
        content = json.dumps(content)
    image_url = payload.get("image_url", None)

    if section is None:
        section = PageSection(
            page=page,
            section_key=section_key,
            title=title,
            content=content,
            image_url=image_url,
        )
        db.add(section)
    else:
        section.title = title
        section.content = content
        section.image_url = image_url

    db.commit()
    db.refresh(section)
    return {
        "id": section.id,
        "page": section.page,
        "section_key": section.section_key,
        "title": section.title,
        "content": section.content,
        "image_url": section.image_url,
    }


# Hero section
@router.get("/api/public/hero")
def get_public_hero(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "hero")


# What We Do section
@router.get("/api/public/what-we-do")
def get_public_what_we_do(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "what-we-do")


# AHUB Network section
@router.get("/api/public/ahub-network")
def get_public_ahub_network(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "ahub-network")


# Statistics section
@router.get("/api/public/statistics")
def get_public_statistics(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "statistics")


# Partners section
@router.get("/api/public/partners")
def get_public_partners(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "partners")


# Distinguished Visitors section
@router.get("/api/public/distinguished-visitors")
def get_public_distinguished_visitors(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "distinguished-visitors")


# Social Links section
@router.get("/api/public/social-links")
def get_public_social_links(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "social-links")


# Awards section
@router.get("/api/public/awards")
def get_public_awards(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "awards")


# Startup Portfolio section
@router.get("/api/public/startup-portfolio")
def get_public_startup_portfolio(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "startup-portfolio")


# Events Calendar section
@router.get("/api/public/events-calendar")
def get_public_events_calendar(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "events-calendar")


# Vision Roadmap section
@router.get("/api/public/vision-roadmap")
def get_public_vision_roadmap(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    # Fetch vision & mission from vision_mission table
    vision_items = db.execute(
        select(VisionMission).order_by(VisionMission.display_order)
    ).scalars().all()

    vision_data = []
    for item in vision_items:
        icon = "Rocket" if item.section_type == "vision" else "Target"
        title = "Our Vision" if item.section_type == "vision" else "Our Mission"
        vision_data.append({
            "id": f"vision-{item.id:02d}",
            "number": f"{item.display_order + 1:02d}",
            "icon": icon,
            "title": title,
            "heading": item.heading,
            "description": item.description or "",
            "image": item.image_url or "",
        })

    # Fetch roadmap image
    roadmap_item = db.execute(select(Roadmap).limit(1)).scalar_one_or_none()
    roadmap_data = None
    if roadmap_item:
        roadmap_data = {
            "image": roadmap_item.image_url or "",
            "title": "Strategic Roadmap",
        }

    # Fetch milestones
    milestone_items = db.execute(
        select(Milestone).order_by(Milestone.display_order)
    ).scalars().all()

    timeline_years = []
    for item in milestone_items:
        timeline_years.append({
            "year": item.year_label,
            "image": item.image_url or "",
            "label": item.tagline or "",
        })

    if not vision_data and not roadmap_data and not timeline_years:
        return None

    return {
        "visionData": vision_data,
        "roadmapData": roadmap_data,
        "timelineYears": timeline_years,
    }


# Student Dashboard section
@router.get("/api/public/student-dashboard")
def get_public_student_dashboard(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "student-dashboard")


# Startup Events section
@router.get("/api/public/startup-events")
def get_public_startup_events(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "startup-events")


# Rewards section
@router.get("/api/public/rewards")
def get_public_rewards(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "rewards")


# Reports section (startup reports + AHUB reports)
@router.get("/api/public/reports")
def get_public_reports(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "reports")


# Internship Registration section
@router.get("/api/public/internship-registration")
def get_public_internship_registration(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "internship-registration")


# Internship Calendar section
@router.get("/api/public/internship-calendar")
def get_public_internship_calendar(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "internship-calendar")


# Institutions Clubs section
@router.get("/api/public/institutions-clubs")
def get_public_institutions_clubs(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "institutions-clubs")


# Startup Blog section
@router.get("/api/public/startup-blog")
def get_public_startup_blog(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "startup-blog")


# Startup Funding section
@router.get("/api/public/startup-funding")
def get_public_startup_funding(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "startup-funding")


# Investors section
@router.get("/api/public/investors")
def get_public_investors(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "investors")


# Partners Page section
@router.get("/api/public/partners-page")
def get_public_partners_page(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "partners-page")


# Operational Model section
@router.get("/api/public/operational-model")
def get_public_operational_model(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "operational-model")


# Join Us section
@router.get("/api/public/join-us")
def get_public_join_us(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "join-us")


# Pitch to Us section
@router.get("/api/public/pitch-to-us")
def get_public_pitch_to_us(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "pitch-to-us")


# Startup Registration section
@router.get("/api/public/startup-registration")
def get_public_startup_registration(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "startup-registration")


# Content Seed section
@router.get("/api/public/content-seed")
def get_public_content_seed(db: Annotated[Session, Depends(get_db)]) -> dict | None:
    return get_section(db, "home", "content-seed")


# Portfolio Companies
@router.get("/api/public/portfolio-companies")
def get_public_portfolio_companies(db: Annotated[Session, Depends(get_db)]):
    items = db.scalars(select(PortfolioCompany).order_by(PortfolioCompany.display_order.asc())).all()
    return items


# Mesh Network
@router.get("/api/public/mesh-network")
def get_public_mesh_network(db: Annotated[Session, Depends(get_db)]):
    items = db.scalars(select(MeshNetwork).order_by(MeshNetwork.display_order.asc())).all()
    return items


# Associated With
@router.get("/api/public/associated-with")
def get_public_associated_with(db: Annotated[Session, Depends(get_db)]):
    items = db.scalars(select(AssociatedWith).order_by(AssociatedWith.display_order.asc())).all()
    return items


# Visitors
@router.get("/api/public/visitors")
@router.get("/api/public/distinguished-visitors")
def get_public_visitors(db: Annotated[Session, Depends(get_db)]):
    items = db.scalars(select(Visitor).order_by(Visitor.display_order.asc())).all()
    return items


# Find Us On / Social Links
@router.get("/api/public/find-us-on")
@router.get("/api/public/social-links")
def get_public_find_us_on(db: Annotated[Session, Depends(get_db)]):
    items = db.scalars(select(FindUsOn).order_by(FindUsOn.display_order.asc())).all()
    return items


