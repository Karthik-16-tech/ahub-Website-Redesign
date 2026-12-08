import pytest
from sqlalchemy import text
from app.database.connection import Base
from app.models import (
    Admin,
    BoardMember,
    CaseStudy,
    Event,
    IncubatorCard,
    InfrastructureItem,
    ImpactMetric,
    InternshipListing,
    JoinUsFormConfig,
    JoinUsSubmission,
    Mentor,
    Milestone,
    PageSection,
    Partner,
    PressItem,
    PressPage,
    Roadmap,
    Startup,
    StartupEvent,
    TeamMember,
    TeamPage,
    PageVisibility,
    VisionMission,
    PortfolioCompany,
    MeshNetwork,
    AssociatedWith,
    Visitor,
    FindUsOn,
)

def test_database_connection(db_session):
    result = db_session.execute(text("SELECT 1"))
    assert result.scalar() == 1

def test_all_models_registered_in_metadata():
    table_names = list(Base.metadata.tables.keys())
    expected_tables = [
        "admins",
        "board_members",
        "case_studies",
        "events",
        "incubator_cards",
        "infrastructure_items",
        "impact_metrics",
        "internship_listings",
        "join_us_form_config",
        "join_us_submissions",
        "mentors",
        "milestones",
        "page_sections",
        "partners",
        "press_items",
        "press_page",
        "roadmaps",
        "startups",
        "startup_events",
        "team_members",
        "team_page",
        "page_visibility",
        "vision_mission",
        "portfolio_companies",
        "mesh_network",
        "associated_with",
        "visitors",
        "find_us_on",
    ]
    for table in expected_tables:
        assert table in table_names, f"Missing table in metadata: {table}"

def test_session_rollback(db_session):
    startup = Startup(
        name="Rollback Test Startup",
        short_description="Testing rollback",
        founder_name="Founder",
    )
    db_session.add(startup)
    db_session.flush()
    assert startup.id is not None
    db_session.rollback()
    
    found = db_session.query(Startup).filter(Startup.name == "Rollback Test Startup").first()
    assert found is None
