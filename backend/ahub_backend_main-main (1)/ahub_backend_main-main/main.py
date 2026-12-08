from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.routers.auth import router as auth_router
from app.routers.event import router as event_router
from app.routers.incubator_card import router as incubator_card_router
from app.routers.page_section import router as page_section_router
from app.routers.startup import router as startup_router
from app.routers.board import router as board_router
from app.routers.case_study import router as case_study_router
from app.routers.mentor import router as mentor_router
from app.routers.team import router as team_router
from app.routers.press import router as press_router
from app.routers.vision_mission import router as vision_mission_router
from app.routers.infrastructure import router as infrastructure_router
from app.routers.roadmap import router as roadmap_router
from app.routers.milestone import router as milestone_router
from app.routers.v1_content import router as v1_content_router
from app.routers.public_sections import router as public_sections_router
from app.routers.vision_roadmap_upload import router as vision_roadmap_upload_router
from app.routers.partner import router as partner_router
from app.routers.join_us import router as join_us_router
from app.routers.impact_metric import router as impact_metric_router
from app.routers.startup_event import router as startup_event_router
from app.routers.internship_listings import router as internship_listings_router
from app.routers.page_visibility import router as page_visibility_router

app = FastAPI(
    title="AHUB Backend",
    description="Backend for Andhra University Hub (AHUB)",
    version="0.1.0",
)

# Production & Development CORS configuration
cors_origins_env = os.getenv("CORS_ORIGINS", "")
extra_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|.*\.a-hub\.co|a-hub\.co|.*\.cloudfront\.net|.*\.amplifyapp\.com)(:\d+)?",
    allow_origins=extra_origins if extra_origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth router
app.include_router(auth_router, prefix="/api/v1")

# All routers use explicit full paths in their decorators to avoid prefix conflicts
app.include_router(page_section_router)
app.include_router(event_router)
app.include_router(incubator_card_router)
app.include_router(startup_router)
app.include_router(board_router)
app.include_router(case_study_router)
app.include_router(mentor_router)
app.include_router(team_router)
app.include_router(press_router)
app.include_router(vision_mission_router)
app.include_router(infrastructure_router)
app.include_router(roadmap_router)
app.include_router(milestone_router)
app.include_router(v1_content_router)
app.include_router(public_sections_router)
app.include_router(vision_roadmap_upload_router)
app.include_router(partner_router)
app.include_router(join_us_router)
app.include_router(impact_metric_router)
app.include_router(startup_event_router)
app.include_router(internship_listings_router)
app.include_router(page_visibility_router)


# Static media files serving for uploaded assets
os.makedirs("uploads", exist_ok=True)
app.mount("/api/public/media", StaticFiles(directory="uploads"), name="media")


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}

