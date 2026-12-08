"""Seed script: create admin + copy board images + insert board members + case studies."""

import os
import shutil
import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database.session import SessionLocal
from app.models.admin import Admin, AdminRole, AdminStatus
from app.models.board import BoardMember
from app.models.case_study import CaseStudy
from app.models.impact_metric import ImpactMetric
from app.models.partner import Partner
from app.models.event import Event
from app.models.infrastructure import InfrastructureItem
from app.core.security import hash_password
from datetime import datetime


ADMIN_EMAIL = "admin@ahub.in"
ADMIN_PASSWORD = "admin123"

# Source images from the frontend assets folder
ASSETS_BOARD_DIR = Path(r"C:\project\ahub-nexus-main\src\assets\board")
UPLOAD_BOARD_DIR = Path("uploads/board")

BOARD_SEED_DATA = [
    {
        "name": "Prof. G.P. Raja Sekhar",
        "title": "Vice Chancellor, Andhra University",
        "bio": "Distinguished academic leader with decades of experience in engineering education and research. Driving strategic vision and governance excellence at AHub Incubation Council.",
        "linked_in": "https://linkedin.com/in/prof-gp-raja-sekhar",
        "image_file": "Prof.G.P.Raja Sekhar.jpeg",
        "image_url": "https://dtfhihp4ovn79.cloudfront.net/board/Prof.G.P.Raja+Sekhar.jpeg",
        "display_order": 0,
    },
    {
        "name": "Prof. K. Rambabu",
        "title": "Registrar",
        "bio": "Eminent professor and researcher contributing deep expertise in technology innovation and academic-industry collaboration. Championing startup incubation and research-driven entrepreneurship.",
        "linked_in": "https://linkedin.com/in/prof-k-rambabu",
        "image_file": "prof.K.Rambabu.png",
        "image_url": "https://dtfhihp4ovn79.cloudfront.net/board/prof.K.Rambabu.png",
        "display_order": 1,
    },
    {
        "name": "Prof. Valli Kumari Vatsavayi",
        "title": "Dean, Research & Development",
        "bio": "Seasoned academician and thought leader bringing strategic insight into technology education, research policy, and innovation ecosystem development across the region.",
        "linked_in": "https://linkedin.com/in/prof-vallikumari-vatsavayi",
        "image_file": "prof.Valli kumari vatsavayi.png",
        "image_url": "https://dtfhihp4ovn79.cloudfront.net/board/prof.Valli+kumari+vatsavayi.png",
        "display_order": 2,
    },
]

# Source case study images
ASSETS_CASE_STUDIES_DIR = Path(r"C:\project\ahub-nexus-main\src\assets\case studies")
UPLOAD_CASE_STUDIES_DIR = Path("uploads/case-studies")

CASE_STUDY_SEED_DATA = [
    {
        "title": "GNY.AI: Artificial Intelligence based Loan Process Automation",
        "description": "Driving smarter loan processing with AI-powered automation, reducing manual effort and improving accuracy.",
        "image_file": "GNY.AI.png",
        "visit_link": "https://drive.google.com/file/d/1yMaynUYkp669bre9H3MWDdGRiAX84xWi/view",
        "display_order": 0,
    },
    {
        "title": "GreenJams: Turning Buildings into Carbon Sinks",
        "description": "Pioneering sustainable solutions to transform buildings into carbon negative environments using innovative materials.",
        "image_file": "Green jams.png",
        "visit_link": "https://drive.google.com/file/d/1OmdBvPAe6Nx_b-SX8cm8gjga4-_WZXHI/view?usp=sharing",
        "display_order": 1,
    },
    {
        "title": "InterviewBuddy: Revolutionizing Job Interviews",
        "description": "Empowering candidates and hiring teams with AI-driven interview platforms that ensure fair and effective hiring outcomes.",
        "image_file": "interview buddy.png",
        "visit_link": "https://drive.google.com/file/d/1WTQs7cm0TJIor7GrsbevloM0Xov2_9wx/view?usp=sharing",
        "display_order": 2,
    },
]


def copy_board_images() -> None:
    """Copy board images from frontend assets to uploads/board/."""
    UPLOAD_BOARD_DIR.mkdir(parents=True, exist_ok=True)

    for member in BOARD_SEED_DATA:
        src = ASSETS_BOARD_DIR / member["image_file"]
        dst = UPLOAD_BOARD_DIR / member["image_file"]
        if src.exists():
            shutil.copy2(src, dst)
            print(f"  [OK] Copied {member['image_file']}")
        elif dst.exists():
            print(f"  [--] Already exists: {member['image_file']}")
        else:
            print(f"  [!!] Source not found: {src}")


def seed_admin(db) -> Admin | None:
    """Create default admin if not exists."""
    existing = db.query(Admin).filter(Admin.email == ADMIN_EMAIL).first()
    if existing:
        print(f"  Admin already exists: {ADMIN_EMAIL}")
        return existing

    admin = Admin(
        email=ADMIN_EMAIL,
        password_hash=hash_password(ADMIN_PASSWORD),
        role=AdminRole.SUPER_ADMIN,
        status=AdminStatus.ACTIVE,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    print(f"  [OK] Admin created: {ADMIN_EMAIL}")
    return admin


def seed_board_members(db) -> None:
    """Insert board member records from seed data."""
    existing_count = db.query(BoardMember).count()
    if existing_count > 0:
        print(f"  Board members already exist ({existing_count} records), skipping seed.")
        return

    for idx, member in enumerate(BOARD_SEED_DATA):
        image_url = member.get("image_url") or f"api/public/media/board/{member['image_file']}"
        record = BoardMember(
            name=member["name"],
            title=member["title"],
            bio=member["bio"],
            image_url=image_url,
            linked_in=member["linked_in"],
            display_order=member["display_order"],
        )
        db.add(record)
        print(f"  [OK] Added board member: {member['name']}")

    db.commit()
    print(f"  [OK] Board members seeded: {len(BOARD_SEED_DATA)} records")


def seed_case_studies(db) -> None:
    """Insert case study records from seed data."""
    existing_count = db.query(CaseStudy).count()
    if existing_count > 0:
        print(f"  Case studies already exist ({existing_count} records), skipping seed.")
        return

    for study in CASE_STUDY_SEED_DATA:
        image_url = f"api/public/media/case-studies/{study['image_file']}"
        record = CaseStudy(
            title=study["title"],
            description=study["description"],
            image_url=image_url,
            visit_link=study["visit_link"],
            display_order=study["display_order"],
        )
        db.add(record)
        print(f"  [OK] Added case study: {study['title']}")

    db.commit()
    print(f"  [OK] Case studies seeded: {len(CASE_STUDY_SEED_DATA)} records")


# Source partner logo images
ASSETS_PARTNER_DIR = Path(r"C:\project\ahub-nexus-main\src\assets\partners")
UPLOAD_PARTNER_DIR = Path("uploads/partners")

PARTNER_SEED_DATA = [
    {
        "name": "TiE Vizag",
        "description": "Empowering entrepreneurs with mentorship, funding access, and global networking opportunities.",
        "website_url": "https://vizag.tie.org/",
        "show_in_ticker": True,
        "display_order": 0,
        "logo_file": "tie.jpg",
    },
    {
        "name": "Avanti Feeds",
        "description": "Industry leader fostering aquaculture innovation and sustainable business partnerships.",
        "website_url": "https://avantifeeds.com/",
        "show_in_ticker": True,
        "display_order": 1,
        "logo_file": "avanti.png",
    },
    {
        "name": "ATPI",
        "description": "Promoting technology parks and industrial innovation infrastructure across regions.",
        "show_in_ticker": True,
        "display_order": 2,
        "logo_file": "atpi.jpg",
    },
    {
        "name": "NASSCOM",
        "description": "Driving technology innovation and startup ecosystem growth across India.",
        "website_url": "https://nasscom.in/",
        "show_in_ticker": True,
        "display_order": 3,
        "logo_file": "nasscom.png",
    },
    {
        "name": "Digifac",
        "description": "Digital factory solutions enabling industry 4.0 transformation.",
        "show_in_ticker": True,
        "display_order": 4,
        "logo_file": "digifac.png",
    },
    {
        "name": "Ministry of Science",
        "description": "Supporting scientific research and technology-led innovation initiatives.",
        "show_in_ticker": True,
        "display_order": 5,
        "logo_file": "ministry of sceince.png",
    },
    {
        "name": "iCompass",
        "description": "Education technology partner supporting student entrepreneurship and innovation.",
        "show_in_ticker": True,
        "display_order": 6,
        "logo_file": "icompass.png",
    },
    {
        "name": "SandLogic",
        "description": "AI and deep-tech partner supporting product innovation and scalable solutions.",
        "show_in_ticker": True,
        "display_order": 7,
        "logo_file": "sandlogic.jpg",
    },
    {
        "name": "Alcove",
        "description": "Collaborative workspaces for startups and innovators.",
        "show_in_ticker": True,
        "display_order": 8,
        "logo_file": "alcove.jpg",
    },
    {
        "name": "Rosys",
        "description": "Technology solutions partner driving digital transformation.",
        "show_in_ticker": True,
        "display_order": 9,
        "logo_file": "rosys.jpg",
    },
]


def copy_partner_images() -> None:
    """Copy partner logo images from frontend assets to uploads/partners/."""
    UPLOAD_PARTNER_DIR.mkdir(parents=True, exist_ok=True)

    for partner in PARTNER_SEED_DATA:
        logo_file = partner.get("logo_file")
        if not logo_file:
            continue
        src = ASSETS_PARTNER_DIR / logo_file
        dst = UPLOAD_PARTNER_DIR / logo_file
        if src.exists():
            shutil.copy2(src, dst)
            print(f"  [OK] Copied {logo_file}")
        elif dst.exists():
            print(f"  [--] Already exists: {logo_file}")
        else:
            print(f"  [!!] Source not found: {src}")


def seed_partners(db) -> None:
    """Insert partner records from seed data."""
    existing_count = db.query(Partner).count()
    if existing_count > 0:
        print(f"  Partners already exist ({existing_count} records), skipping seed.")
        return

    for partner in PARTNER_SEED_DATA:
        logo_file = partner.get("logo_file")
        logo_url = f"api/public/media/partners/{logo_file}" if logo_file else None
        record = Partner(
            name=partner["name"],
            description=partner["description"],
            logo_url=logo_url,
            website_url=partner.get("website_url"),
            show_in_ticker=partner["show_in_ticker"],
            display_order=partner["display_order"],
        )
        db.add(record)
        print(f"  [OK] Added partner: {partner['name']}")

    db.commit()
    print(f"  [OK] Partners seeded: {len(PARTNER_SEED_DATA)} records")


IMPACT_SEED_DATA = [
    {"metric_id": "active-startups", "value": "237", "label": "ACTIVE STARTUPS", "display_order": 0},
    {"metric_id": "startups-graduated", "value": "42", "label": "STARTUPS GRADUATED", "display_order": 1},
    {"metric_id": "international-startups", "value": "14", "label": "INTERNATIONAL STARTUPS", "display_order": 2},
    {"metric_id": "employment-generated", "value": "726", "label": "EMPLOYMENT GENERATED", "display_order": 3},
    {"metric_id": "interns", "value": "400", "label": "INTERNS", "display_order": 4},
    {"metric_id": "funds-raised", "value": "151 Cr", "label": "FUNDS RAISED", "display_order": 5},
    {"metric_id": "space-built-up", "value": "124500 Sq.ft", "label": "INCUBATION SPACE", "sub_label": "(BUILT UP)", "display_order": 6},
    {"metric_id": "space-operational", "value": "65500 Sq.ft", "label": "INCUBATION SPACE", "sub_label": "(OPERATIONAL)", "display_order": 7},
    {"metric_id": "events", "value": "276", "label": "EVENTS", "display_order": 8},
]


def seed_impact_metrics(db) -> None:
    """Insert impact metric records from seed data."""
    existing_count = db.query(ImpactMetric).count()
    if existing_count > 0:
        print(f"  Impact metrics already exist ({existing_count} records), skipping seed.")
        return

    for item in IMPACT_SEED_DATA:
        record = ImpactMetric(**item)
        db.add(record)
        print(f"  [OK] Added impact metric: {item['metric_id']}")

    db.commit()
    print(f"  [OK] Impact metrics seeded: {len(IMPACT_SEED_DATA)} records")


# Source events images
ASSETS_EVENTS_DIR = Path(r"C:\project\ahub-nexus-main\src\assets\latest events")
UPLOAD_EVENTS_DIR = Path("uploads/events")

EVENT_SEED_DATA = [
    {
        "title": "Drone Race 2026",
        "description": "FLY. LEARN. WIN. Get ready, Vizag! DRONE RACE 2026 is here to test your speed, skill, and strategy.",
        "image_file": "FLY. LEARN. WIN.Get ready, Vizag! DRONE RACE 2026 is here to test your speed, skill, and strate.jpg",
        "event_date": "2026-07-11T10:00:00Z",
        "location": "Andhra University Grounds, Vizag",
        "registration_link": "https://www.instagram.com/p/DaSuX6ZMxa9/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "IDEA BOUT 2026",
        "description": "IDEA BOUT 2026 - Where Ideas Become Startups. Are you ready to transform your innovative concepts into reality?",
        "image_file": "IDEA BOUT 2026- Where Ideas Become StartupsAre you ready to transform your innovative concepts .jpg",
        "event_date": "2026-06-24T10:00:00Z",
        "location": "Incubation Council, North Campus – Andhra University",
        "registration_link": "https://www.instagram.com/p/DZ-J-LjMxDN/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "Been There, Done That",
        "description": "Classroom session with experienced entrepreneurs sharing real startup lessons and global study insights.",
        "image_file": "You land, and just like that, you are a foreigner, signed up to live and study in a place that d.jpg",
        "event_date": "2026-05-31T16:00:00Z",
        "location": "GMR Seminar Hall, AU Science & Technology Bhavan",
        "registration_link": "https://www.instagram.com/p/DZATshumRhK/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "Natural Farming & Organic Products Exhibition",
        "description": "Exhibition and sale of cow-based natural farming and organic natural products.",
        "image_file": "ఇప్పుడు గాజువాకలోగో-ఆధారిత ప్రకృతి  వ్యవసాయం, మరియు సేంద్రీయ సహజ ఉత్పత్తులు ప్రదర్శన,  అమ్మకాల స.jpg",
        "event_date": "2026-04-21T09:00:00Z",
        "location": "Gajuwaka Exhibition Grounds, Vizag",
        "registration_link": "https://www.instagram.com/p/DXZNiUnlNH7/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "Pre-AI Summit",
        "description": "Pre-AI Summit – Student Registration Open! Andhra University students, here is your chance to dive into AI innovation.",
        "image_file": "Pre-AI Summit – Student Registration Open!Andhra University students, here is your chance to div.jpg",
        "event_date": "2026-02-07T09:30:00Z",
        "location": "AU Convention Center, Beach Road, Visakhapatnam",
        "registration_link": "https://www.instagram.com/p/DUdLADYDHlv/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "Find Your First Customers",
        "description": "Want to learn how real startups get their first customers? Practical strategies for customer acquisition.",
        "image_file": "🚀 Want to learn how real startups get their first customersMost people build something… and th.webp",
        "event_date": "2025-12-10T15:00:00Z",
        "location": "AHUB Incubation Center, Andhra University",
        "registration_link": "https://www.instagram.com/p/DSB4Y30k7tf/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    },
    {
        "title": "Spark Nation Hackathon",
        "description": "The poster of the Codium Spark Nation Hackathon program was unveiled by Andhra University Vice-Chancellor.",
        "image_file": "The poster of the Codium Spark Nation Hackathon program was unveiled by Andhra University Vice-C.jpg",
        "event_date": "2025-10-24T09:00:00Z",
        "location": "Andhra University Campus, Visakhapatnam",
        "registration_link": "https://www.instagram.com/p/DQKly0gknvP/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    }
]


def copy_event_images() -> None:
    """Copy event images from frontend assets to uploads/events/."""
    UPLOAD_EVENTS_DIR.mkdir(parents=True, exist_ok=True)

    for item in EVENT_SEED_DATA:
        image_file = item["image_file"]
        src = ASSETS_EVENTS_DIR / image_file
        dst = UPLOAD_EVENTS_DIR / image_file
        if src.exists():
            shutil.copy2(src, dst)
            print(f"  [OK] Copied {image_file}")
        elif dst.exists():
            print(f"  [--] Already exists: {image_file}")
        else:
            print(f"  [!!] Source not found: {str(src).encode('ascii', errors='replace').decode('ascii')}")


INFRASTRUCTURE_SEED_DATA = [
    # Hero
    {"section": "hero", "label": "Hero Image", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg", "display_order": 0},
    # Side Images
    {"section": "side", "label": "Collaborative Environment", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png", "display_order": 0},
    {"section": "side", "label": "Events & Community Spaces", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg", "display_order": 1},
    {"section": "side", "label": "Advanced Research Facilities", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg", "display_order": 2},
    {"section": "side", "label": "Facility Gallery", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg", "display_order": 3},
    # Gallery Strip
    {"section": "gallery", "label": "Coworking Space", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg", "display_order": 0},
    {"section": "gallery", "label": "Startup Bays", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png", "display_order": 1},
    {"section": "gallery", "label": "Event Hall", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg", "display_order": 2},
    {"section": "gallery", "label": "Seminar Room", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png", "display_order": 3},
    {"section": "gallery", "label": "Innovation Labs", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg", "display_order": 4},
    # Masonry Gallery
    {"section": "masonry", "label": "AHUB Campus", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg", "display_order": 0},
    {"section": "masonry", "label": "IoT & Robotics Lab", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg", "display_order": 1},
    {"section": "masonry", "label": "Collaborative Zones", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png", "display_order": 2},
    {"section": "masonry", "label": "Conference Hall", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg", "display_order": 3},
    {"section": "masonry", "label": "Founder Workspace", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg", "display_order": 4},
    {"section": "masonry", "label": "Research Lab", "image_url": "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg", "display_order": 5},
]


def seed_infrastructure(db) -> None:
    """Insert infrastructure records from seed data."""
    existing_count = db.query(InfrastructureItem).count()
    if existing_count > 0:
        print(f"  Infrastructure items already exist ({existing_count} records), skipping seed.")
        return

    for item in INFRASTRUCTURE_SEED_DATA:
        record = InfrastructureItem(
            section=item["section"],
            label=item["label"],
            image_url=item["image_url"],
            display_order=item["display_order"]
        )
        db.add(record)
        print(f"  [OK] Added infrastructure item: {item['section']} - {item['label']}")

    db.commit()
    print(f"  [OK] Infrastructure seeded: {len(INFRASTRUCTURE_SEED_DATA)} records")


def seed_events(db) -> None:
    """Insert event records from seed data."""
    existing_count = db.query(Event).count()
    if existing_count > 0:
        print(f"  Events already exist ({existing_count} records), skipping seed.")
        return

    for item in EVENT_SEED_DATA:
        image_url = f"api/public/media/events/{item['image_file']}"
        record = Event(
            title=item["title"],
            description=item["description"],
            image_url=image_url,
            event_date=datetime.fromisoformat(item["event_date"].replace("Z", "+00:00")),
            location=item["location"],
            registration_link=item["registration_link"]
        )
        db.add(record)
        print(f"  [OK] Added event: {item['title']}")

    db.commit()
    print(f"  [OK] Events seeded: {len(EVENT_SEED_DATA)} records")


def main() -> None:
    print("\n=== AHUB Backend Seed ===\n")

    print("Step 1: Copying board images...")
    copy_board_images()

    print("\nStep 2: Copying partner logo images...")
    copy_partner_images()

    print("\nStep 2b: Copying event images...")
    copy_event_images()

    print("\nStep 3: Initializing database session...")
    db = SessionLocal()
    try:
        print("\nStep 4: Creating admin user...")
        seed_admin(db)

        print("\nStep 5: Seeding board members...")
        seed_board_members(db)

        print("\nStep 6: Seeding case studies...")
        seed_case_studies(db)

        print("\nStep 7: Seeding partners...")
        seed_partners(db)

        print("\nStep 8: Seeding impact metrics...")
        seed_impact_metrics(db)

        print("\nStep 9: Seeding events...")
        seed_events(db)

        print("\nStep 10: Seeding infrastructure...")
        seed_infrastructure(db)

        print("\n=== Seed complete ===")
        print(f"  Admin login: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
        print(f"  Images in: {UPLOAD_BOARD_DIR.resolve()}\n")
    finally:
        db.close()


if __name__ == "__main__":
    main()
