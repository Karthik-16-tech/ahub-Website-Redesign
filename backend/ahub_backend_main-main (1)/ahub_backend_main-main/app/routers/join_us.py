import csv
import io
import logging
from datetime import datetime, timezone
from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.join_us import JoinUsFormConfig, JoinUsSubmission
from app.schemas.join_us import (
    JoinUsFormConfigResponse,
    JoinUsFormConfigUpdate,
    SubmissionData,
    SubmissionResponse,
)
from app.services.email_service import send_submission_email, send_user_confirmation_email
from app.services.google_sheets_service import append_to_google_sheets

logger = logging.getLogger(__name__)

router = APIRouter(tags=["join-us"])

# ── Default configs ──────────────────────────────────────────────

DEFAULT_JOIN_US_FIELDS = [
    {"id": "name", "type": "text", "label": "Full Name", "placeholder": "Enter full name", "required": True, "order": 0},
    {"id": "email", "type": "email", "label": "Email", "placeholder": "Enter email", "required": True, "order": 1},
    {"id": "phone", "type": "phone", "label": "Phone", "placeholder": "Enter phone number", "required": True, "order": 2},
    {"id": "purpose", "type": "select", "label": "Purpose", "placeholder": "Select purpose", "required": True, "order": 3, "options": ["Incubate", "Mentor", "Volunteer", "Network", "Invest", "CSR Partner", "Donate", "Advisory Board", "Associate", "Pitch to Us"]},
    {"id": "about", "type": "textarea", "label": "About you", "placeholder": "Tell us something about you", "required": True, "order": 4},
]

DEFAULT_PITCH_TO_US_FIELDS = [
    {"id": "founder_name", "type": "text", "label": "Founder Name", "placeholder": "Enter your full name", "required": True, "order": 0},
    {"id": "email", "type": "email", "label": "Email Address", "placeholder": "founder@startup.com", "required": True, "order": 1},
    {"id": "phone", "type": "phone", "label": "Phone Number", "placeholder": "+91 XXXXX XXXXX", "required": True, "order": 2},
    {"id": "linkedin", "type": "url", "label": "LinkedIn Profile", "placeholder": "linkedin.com/in/...", "required": False, "order": 3},
    {"id": "startup_name", "type": "text", "label": "Startup Name", "placeholder": "Enter startup name", "required": True, "order": 4},
    {"id": "website", "type": "url", "label": "Website (if any)", "placeholder": "https://yourstartup.com", "required": False, "order": 5},
    {"id": "industry", "type": "select", "label": "Industry Category", "placeholder": "Select your industry", "required": True, "order": 6, "options": ["Artificial Intelligence", "Climate Tech", "Consumer / D2C", "DeepTech", "EdTech", "FinTech", "HealthTech", "SaaS / B2B", "AgriTech", "Robotics", "Cybersecurity", "Other"]},
    {"id": "year_founded", "type": "text", "label": "Year Founded", "placeholder": "e.g. 2023", "required": False, "order": 7},
    {"id": "team_size", "type": "text", "label": "Team Size", "placeholder": "e.g. 3 co-founders", "required": False, "order": 8},
    {"id": "revenue", "type": "text", "label": "Current Revenue (optional)", "placeholder": "e.g. \u20b95L ARR", "required": False, "order": 9},
    {"id": "stage", "type": "radio", "label": "What stage are you at?", "placeholder": "Select your stage", "required": True, "order": 10, "options": ["Idea Stage", "Early Traction", "Growth Stage", "Revenue Positive"]},
    {"id": "problem_statement", "type": "textarea", "label": "Problem Statement", "placeholder": "What problem are you solving and for whom?", "required": True, "order": 11},
    {"id": "solution", "type": "textarea", "label": "Your Solution", "placeholder": "How does your product/service solve the problem uniquely?", "required": True, "order": 12},
    {"id": "traction", "type": "textarea", "label": "Traction & Milestones", "placeholder": "List any early customers, pilots, revenue, partnerships, or awards.", "required": False, "order": 13},
    {"id": "funding_ask", "type": "textarea", "label": "Funding Ask (if any)", "placeholder": "How much are you raising and how will you use it?", "required": False, "order": 14},
    {"id": "pitch_deck", "type": "file", "label": "Pitch Deck", "placeholder": "Upload PDF / PPT, max 20MB", "required": True, "order": 15, "accept": ".pdf,.ppt,.pptx"},
]

DEFAULT_INCUBATION_FIELDS = [
    {"id": "startup_name", "type": "text", "label": "Startup / Venture Name", "placeholder": "Enter startup or venture name", "required": True, "order": 0},
    {"id": "founder_name", "type": "text", "label": "Name of CEO / Founder", "placeholder": "Enter name", "required": True, "order": 1},
    {"id": "founders", "type": "text", "label": "Name of the Founders", "placeholder": "Enter all founders' names", "required": True, "order": 2},
    {"id": "ceo_father", "type": "text", "label": "CEO Father", "placeholder": "Enter CEO father's name", "required": False, "order": 3},
    {"id": "address", "type": "textarea", "label": "Physical Postal Address", "placeholder": "Enter full address", "required": True, "order": 4},
    {"id": "email", "type": "email", "label": "Email", "placeholder": "Enter email", "required": True, "order": 5},
    {"id": "contact", "type": "phone", "label": "Contact Number of Founder / CEO", "placeholder": "Enter contact number", "required": True, "order": 6},
    {"id": "spoc_name", "type": "text", "label": "Name of the SPOC", "placeholder": "Enter name", "required": True, "order": 7},
    {"id": "spoc_contact", "type": "phone", "label": "Contact Number of the SPOC", "placeholder": "Enter contact number", "required": True, "order": 8},
    {"id": "cofounder_details", "type": "textarea", "label": "Co-founders details (with Aadhar numbers)", "placeholder": "Enter details", "required": True, "order": 9},
    {"id": "website", "type": "url", "label": "Website of Startup (if any)", "placeholder": "Enter website URL", "required": False, "order": 10},
    {"id": "video_url", "type": "url", "label": "Video URL (if any)", "placeholder": "Enter video URL", "required": False, "order": 11},
    {"id": "startup_logo", "type": "file", "label": "Startup Photograph/Logo", "placeholder": "Upload 1 supported file. Max 10 MB", "required": True, "order": 12, "accept": "image/*"},
]

DEFAULT_STARTUP_REGISTRATION_FIELDS = [
    { "id": "startup_name", "type": "text", "label": "Startup Name", "placeholder": "Enter startup name", "required": True, "order": 0 },
    { "id": "founder_name", "type": "text", "label": "Founder Name", "placeholder": "Enter full name", "required": True, "order": 1 },
    { "id": "email", "type": "email", "label": "Email Address", "placeholder": "founder@startup.com", "required": True, "order": 2 },
    { "id": "phone", "type": "phone", "label": "Phone Number", "placeholder": "+91 XXXXX XXXXX", "required": True, "order": 3 },
    { "id": "industry", "type": "select", "label": "Industry", "placeholder": "Select industry", "required": True, "options": ["Artificial Intelligence / ML", "AgriTech", "Climate Tech", "Consumer / D2C", "DeepTech / Hardware", "EdTech", "FinTech", "HealthTech / MedTech", "SaaS / Enterprise", "Robotics / IoT", "Cybersecurity", "Logistics / Supply Chain", "Social Impact", "Other"], "order": 4 },
    { "id": "funding_stage", "type": "select", "label": "Funding Stage", "placeholder": "Select funding stage", "required": True, "options": ["Bootstrapped", "Pre-Seed", "Seed", "Series A", "Series B+"], "order": 5 },
    { "id": "description", "type": "textarea", "label": "Brief Description", "placeholder": "Describe your startup...", "required": True, "order": 6 },
    { "id": "logo", "type": "file", "label": "Startup Logo", "placeholder": "Upload image", "required": True, "accept": "image/*", "order": 7 },
    { "id": "pitch_deck", "type": "file", "label": "Pitch Deck", "placeholder": "Upload PDF", "required": False, "accept": ".pdf,.ppt,.pptx", "order": 8 }
]

DEFAULT_EVENT_REGISTRATION_FIELDS = [
    {
        "id": "google_form_url",
        "type": "url",
        "label": "Registration Google Form URL",
        "placeholder": "https://docs.google.com/forms/d/...",
        "value": "https://forms.gle/ahub-events",
        "required": True,
        "order": 0,
    }
]

DEFAULT_INTERNSHIP_REGISTRATION_FIELDS = [
    { "id": "fullName", "type": "text", "label": "Full Name", "placeholder": "e.g., John Doe", "required": True, "order": 0 },
    { "id": "email", "type": "email", "label": "Email Address", "placeholder": "e.g., john@email.com", "required": True, "order": 1 },
    { "id": "dob", "type": "date", "label": "Date of Birth", "placeholder": "", "required": True, "order": 2 },
    { "id": "skills", "type": "text", "label": "Skills", "placeholder": "e.g., React, Python, SQL, Figma", "required": True, "order": 3 },
    { "id": "resume", "type": "file", "label": "Resume Upload", "placeholder": "Upload your resume (PDF/DOC)", "required": True, "accept": ".pdf,.doc,.docx", "order": 4 },
    { "id": "domain", "type": "select", "label": "Preferred Domain", "placeholder": "Select your preferred domain", "required": True, "options": ["Frontend", "Backend", "AI/ML", "Data Science", "Product Design", "Marketing"], "order": 5 },
    { "id": "motivation", "type": "textarea", "label": "Motivation", "placeholder": "Tell us why you want this internship...", "required": True, "order": 6 }
]


def _get_default_fields(form_type: str) -> list[dict]:
    if form_type == "join_us":
        return DEFAULT_JOIN_US_FIELDS
    elif form_type == "incubation":
        return DEFAULT_INCUBATION_FIELDS
    elif form_type == "pitch_to_us":
        return DEFAULT_PITCH_TO_US_FIELDS
    elif form_type == "startup_registration":
        return DEFAULT_STARTUP_REGISTRATION_FIELDS
    elif form_type == "event_registration":
        return DEFAULT_EVENT_REGISTRATION_FIELDS
    elif form_type == "internship_registration":
        return DEFAULT_INTERNSHIP_REGISTRATION_FIELDS
    raise HTTPException(status_code=400, detail="Invalid form_type")


def _merge_missing_fields(existing_fields: list[dict], default_fields: list[dict]) -> list[dict]:
    default_by_id = {df["id"]: df for df in default_fields}
    existing_ids = {f["id"] for f in existing_fields}
    merged = list(existing_fields)
    max_order = max((f.get("order", 0) for f in existing_fields), default=-1)

    # Update type/accept/placeholder/required on existing fields to match defaults
    for i, ef in enumerate(merged):
        df = default_by_id.get(ef["id"])
        if df:
            for key in ("type", "accept", "placeholder", "required", "options"):
                if key in df and ef.get(key) != df[key]:
                    merged[i] = {**ef, key: df[key]}

    # Add fields that are completely missing
    for df in default_fields:
        if df["id"] not in existing_ids:
            field = {**df, "order": max_order + 1}
            max_order += 1
            merged.append(field)
    return merged


def _get_or_create_config(db: Session, form_type: str) -> JoinUsFormConfig:
    config = db.scalar(select(JoinUsFormConfig).where(JoinUsFormConfig.form_type == form_type))

    defaults = {
        "join_us": {
            "title": "Join Us",
            "subtitle": "Partner, collaborate or contribute",
            "submit_button_text": "Submit",
            "success_message": "Thank you for your submission! We will get back to you shortly.",
        },
        "incubation": {
            "title": "Incubation Registration",
            "subtitle": "For startups and ventures",
            "submit_button_text": "Submit Registration",
            "success_message": "Thank you for your registration! We will review and get back to you.",
        },
        "pitch_to_us": {
            "title": "Startup Pitch Submission",
            "subtitle": "Tell us about your venture",
            "submit_button_text": "Submit Pitch",
            "success_message": "Thank you for your pitch! Our team will review it and get back to you within 5-7 business days.",
        },
        "startup_registration": {
            "title": "Startup Registration Form",
            "subtitle": "AUIC Incubation Programme",
            "submit_button_text": "Submit Registration",
            "success_message": "Thank you for your startup registration! Our team will review and get back to you.",
        },
        "event_registration": {
            "title": "Register for Events",
            "subtitle": "Join our workshops, demo days, investor meets, and startup showcases. Reserve your spot today.",
            "submit_button_text": "Register on Google Form",
            "success_message": "https://forms.gle/ahub-events",
        },
        "internship_registration": {
            "title": "Internship Registration",
            "subtitle": "Apply for student internships at āhub portfolio startups",
            "submit_button_text": "Submit Application",
            "success_message": "Thank you for your internship application! Our talent team will review and connect with you.",
        },
    }

    if not config:
        base = defaults.get(form_type)
        if not base:
            raise HTTPException(status_code=400, detail="Invalid form_type")
        config = JoinUsFormConfig(
            form_type=form_type,
            title=base["title"],
            subtitle=base["subtitle"],
            submit_button_text=base["submit_button_text"],
            success_message=base["success_message"],
            fields=_get_default_fields(form_type),
        )
        db.add(config)
        db.commit()
        db.refresh(config)
        return config

    # Merge new default fields into existing config
    default_fields = _get_default_fields(form_type)
    merged = _merge_missing_fields(config.fields, default_fields)
    if len(merged) > len(config.fields):
        config.fields = merged
        db.commit()
        db.refresh(config)

    return config


# ── Public: Get form config ──────────────────────────────────────

@router.get("/api/public/join-us/config", response_model=JoinUsFormConfigResponse)
def get_public_form_config(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    db: Annotated[Session, Depends(get_db)] = None,
):
    return _get_or_create_config(db, form_type)


# ── Public: Submit form ──────────────────────────────────────────

@router.post("/api/public/join-us/submit", status_code=status.HTTP_201_CREATED)
def submit_form(
    body: SubmissionData,
    request: Request,
    db: Annotated[Session, Depends(get_db)] = None,
):
    if body.form_type not in ("join_us", "incubation", "pitch_to_us", "startup_registration", "event_registration", "internship_registration"):
        raise HTTPException(status_code=400, detail="Invalid form_type")

    # Validate config exists
    config = _get_or_create_config(db, body.form_type)

    # Validate required fields with smart alias fallback
    ALIAS_MAP = {
        "founder_name": ["name", "full_name", "fullName", "ceo_name", "applicant_name"],
        "ceo_name": ["founder_name", "name", "full_name", "fullName", "applicant_name"],
        "name": ["founder_name", "ceo_name", "full_name", "fullName", "applicant_name"],
        "full_name": ["name", "founder_name", "ceo_name", "fullName", "applicant_name"],
        "fullName": ["name", "full_name", "founder_name", "ceo_name", "applicant_name"],
        "email": ["email_address", "contact_email", "applicant_email"],
        "phone": ["contact", "phone_number", "mobile", "contact_number"],
        "contact": ["phone", "phone_number", "mobile", "contact_number"],
        "address": ["location", "city", "postal_address"],
        "spoc_name": ["founder_name", "name", "full_name", "ceo_name"],
        "spoc_phone": ["phone", "contact", "phone_number", "mobile"],
        "entity_type": ["stage", "funding_stage"],
    }

    for field in config.fields:
        f_id = field["id"]
        # If missing, check aliases
        if f_id not in body.data:
            for alias in ALIAS_MAP.get(f_id, []):
                if alias in body.data and body.data[alias]:
                    body.data[f_id] = body.data[alias]
                    break

        if field.get("required") and (f_id not in body.data or body.data[f_id] in (None, "")):
            raise HTTPException(
                status_code=422,
                detail=f"Field '{field.get('label', f_id)}' is required",
            )

    submitted_at = datetime.now(timezone.utc).isoformat()

    submission = JoinUsSubmission(
        form_type=body.form_type,
        data={
            **body.data,
            "_submitted_at": submitted_at,
        },
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent", ""),
        status="new",
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    # Email notification (non-blocking)
    try:
        form_name = {
            "join_us": "Join Us",
            "incubation": "Incubation Registration",
            "pitch_to_us": "Pitch to Us",
            "startup_registration": "Startup Registration",
            "event_registration": "Event Registration",
            "internship_registration": "Internship Registration",
        }.get(body.form_type, "Application Form")

        # 1. Send alert notification to Admin / Tech Support
        send_submission_email(form_name, body.data, submitted_at)

        # 2. Extract applicant email & name and send Thank You confirmation email to user
        user_email = (
            body.data.get("email")
            or body.data.get("email_address")
            or body.data.get("contact_email")
            or body.data.get("applicant_email")
        )
        user_name = (
            body.data.get("name")
            or body.data.get("full_name")
            or body.data.get("founder_name")
            or body.data.get("student_name")
            or body.data.get("applicant_name")
            or "Valued Applicant"
        )

        if user_email and isinstance(user_email, str) and "@" in user_email:
            send_user_confirmation_email(
                to_email=user_email.strip(),
                user_name=str(user_name).strip(),
                form_type_key=body.form_type,
                form_name=form_name,
                fields=body.data,
                submitted_at=submitted_at,
            )
    except Exception as e:
        logger.error(f"Email notification failed: {e}")

    # Google Sheets (non-blocking)
    try:
        append_to_google_sheets(body.form_type, body.data)
    except Exception as e:
        logger.error(f"Google Sheets sync failed: {e}")

    return {"status": "success", "id": submission.id, "message": config.success_message}


# ── Admin: Get config ────────────────────────────────────────────

@router.get("/api/admin/join-us/config", response_model=JoinUsFormConfigResponse)
def get_admin_form_config(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin
    return _get_or_create_config(db, form_type)


# ── Admin: Update config ─────────────────────────────────────────

@router.put("/api/admin/join-us/config", response_model=JoinUsFormConfigResponse)
def update_form_config(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    body: JoinUsFormConfigUpdate = None,
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin
    config = _get_or_create_config(db, form_type)

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(config, field, value)

    db.commit()
    db.refresh(config)
    return config


# ── Admin: List submissions ──────────────────────────────────────

@router.get("/api/admin/join-us/submissions")
def list_submissions(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    search: str = Query("", max_length=200),
    status_filter: str = Query("", alias="status"),
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=500),
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin

    query = select(JoinUsSubmission).where(JoinUsSubmission.form_type == form_type)

    if status_filter:
        query = query.where(JoinUsSubmission.status == status_filter)

    if search:
        search_lower = search.lower()
        all_rows = db.scalars(query.order_by(JoinUsSubmission.created_at.desc())).all()
        filtered = [s for s in all_rows if search_lower in str(s.data).lower()]
        total = len(filtered)
        offset = (page - 1) * per_page
        submissions = filtered[offset:offset + per_page]
    else:
        total = db.execute(
            select(func.count(JoinUsSubmission.id)).where(JoinUsSubmission.form_type == form_type)
        ).scalar() or 0
        offset = (page - 1) * per_page
        submissions = db.scalars(query.order_by(JoinUsSubmission.created_at.desc()).offset(offset).limit(per_page)).all()

    return {
        "submissions": [SubmissionResponse.model_validate(s) for s in submissions],
        "total": total,
        "page": page,
        "per_page": per_page,
    }


# ── Admin: Export CSV ────────────────────────────────────────────

@router.get("/api/admin/join-us/submissions/export/csv")
def export_csv(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin
    submissions = db.scalars(
        select(JoinUsSubmission)
        .where(JoinUsSubmission.form_type == form_type)
        .order_by(JoinUsSubmission.created_at.desc())
    ).all()

    all_keys = ["id", "form_type", "status", "created_at", "ip_address"]
    for s in submissions:
        for k in s.data:
            if k not in all_keys:
                all_keys.append(k)

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(all_keys)
    for s in submissions:
        row = []
        for k in all_keys:
            if k in ("id", "form_type", "status", "created_at", "ip_address"):
                val = getattr(s, k, "")
            else:
                val = s.data.get(k, "")
            row.append(str(val) if val is not None else "")
        writer.writerow(row)

    output.seek(0)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={form_type}_submissions.csv"},
    )


# ── Admin: Export Excel ──────────────────────────────────────────

@router.get("/api/admin/join-us/submissions/export/excel")
def export_excel(
    form_type: str = Query("join_us", pattern="^(join_us|incubation|pitch_to_us|startup_registration|event_registration|internship_registration)$"),
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin
    try:
        import openpyxl
    except ImportError:
        raise HTTPException(status_code=500, detail="openpyxl not installed, run: pip install openpyxl")

    submissions = db.scalars(
        select(JoinUsSubmission)
        .where(JoinUsSubmission.form_type == form_type)
        .order_by(JoinUsSubmission.created_at.desc())
    ).all()

    all_keys = ["id", "form_type", "status", "created_at", "ip_address"]
    for s in submissions:
        for k in s.data:
            if k not in all_keys:
                all_keys.append(k)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"{form_type} submissions"
    ws.append(all_keys)

    for s in submissions:
        row = []
        for k in all_keys:
            if k in ("id", "form_type", "status", "created_at", "ip_address"):
                val = getattr(s, k, "")
            else:
                val = s.data.get(k, "")
            row.append(val if val is not None else "")
        ws.append(row)

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    return Response(
        content=output.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={form_type}_submissions.xlsx"},
    )


# ── Admin: Get single submission ─────────────────────────────────

@router.get("/api/admin/join-us/submissions/{submission_id}", response_model=SubmissionResponse)
def get_submission(
    submission_id: int,
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
):
    _ = current_admin
    submission = db.get(JoinUsSubmission, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    return submission


# ── Admin: Delete submission ─────────────────────────────────────

@router.delete("/api/admin/join-us/submissions/{submission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_submission(
    submission_id: int,
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> Response:
    _ = current_admin
    submission = db.get(JoinUsSubmission, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    db.delete(submission)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
