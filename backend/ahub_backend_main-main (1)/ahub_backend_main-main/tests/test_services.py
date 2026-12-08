import os
from unittest.mock import MagicMock, patch
from datetime import datetime

from app.models.admin import Admin, AdminRole, AdminStatus
from app.schemas.startup import StartupCreate, StartupUpdate
from app.schemas.event import EventCreate, EventUpdate
from app.schemas.incubator_card import IncubatorCardCreate, IncubatorCardUpdate
from app.schemas.page_section import PageSectionCreate, PageSectionUpdate

from app.services.auth_service import authenticate_admin
from app.services.startup_service import (
    get_startups,
    get_startup,
    create_startup,
    update_startup,
    delete_startup,
)
from app.services.event_service import (
    get_events,
    get_event,
    create_event,
    update_event,
    delete_event,
)
from app.services.incubator_card_service import (
    get_incubator_cards,
    get_incubator_card,
    create_incubator_card,
    update_incubator_card,
    delete_incubator_card,
)
from app.services.page_section_service import (
    get_home_sections,
    create_section,
    update_section,
)
from app.services.email_service import (
    get_smtp_config,
    _build_msg,
    build_submission_email,
    build_user_confirmation_email,
    send_user_confirmation_email,
    send_submission_email,
)
from app.services.google_sheets_service import append_to_google_sheets, get_sheets_service


# ── Auth Service Tests ────────────────────────────────────────────────────────
def test_auth_service_authenticate_admin_success(db_session, test_admin):
    admin = authenticate_admin(db_session, test_admin.email, "Admin@123")
    assert admin is not None
    assert admin.id == test_admin.id


def test_auth_service_authenticate_admin_wrong_password(db_session, test_admin):
    admin = authenticate_admin(db_session, test_admin.email, "WrongPass")
    assert admin is None


def test_auth_service_authenticate_admin_nonexistent(db_session):
    admin = authenticate_admin(db_session, "nobody@nowhere.com", "Secret123")
    assert admin is None


def test_auth_service_authenticate_admin_inactive(db_session, test_inactive_admin):
    admin = authenticate_admin(db_session, test_inactive_admin.email, "Inactive@123")
    assert admin is None


# ── Startup Service Tests ─────────────────────────────────────────────────────
def test_startup_service_crud_lifecycle(db_session):
    # 1. Create
    data = StartupCreate(
        name="NeuroBotics AI",
        short_description="Next-gen robotics platform",
        founder_name="Dr. Alan Turing",
        category="DeepTech",
        industry="Robotics",
        website_url="https://neurobotics.ai",
        display_order=1,
    )
    startup = create_startup(db_session, data)
    assert startup.id is not None
    assert startup.name == "NeuroBotics AI"

    # 2. Get by ID
    fetched = get_startup(db_session, startup.id)
    assert fetched is not None
    assert fetched.name == "NeuroBotics AI"

    # 3. List
    startups = get_startups(db_session)
    assert len(startups) >= 1
    assert any(s.id == startup.id for s in startups)

    # 4. Update
    update_data = StartupUpdate(name="NeuroBotics International")
    updated = update_startup(db_session, startup.id, update_data)
    assert updated is not None
    assert updated.name == "NeuroBotics International"

    # 5. Delete
    deleted = delete_startup(db_session, startup.id)
    assert deleted is True
    assert get_startup(db_session, startup.id) is None

    # 6. Delete Non-existent
    assert delete_startup(db_session, 999999) is False
    assert update_startup(db_session, 999999, update_data) is None


# ── Event Service Tests ───────────────────────────────────────────────────────
def test_event_service_crud_lifecycle(db_session):
    data = EventCreate(
        title="AI Hackathon 2026",
        event_date=datetime(2026, 11, 20, 9, 30),
        location="AHUB Innovation Center",
        description="Grand AI Builder Challenge",
    )
    event = create_event(db_session, data)
    assert event.id is not None
    assert event.title == "AI Hackathon 2026"

    fetched = get_event(db_session, event.id)
    assert fetched is not None

    events = get_events(db_session)
    assert any(e.id == event.id for e in events)

    updated = update_event(db_session, event.id, EventUpdate(location="Online & Hybrid"))
    assert updated is not None
    assert updated.location == "Online & Hybrid"

    deleted = delete_event(db_session, event.id)
    assert deleted is True
    assert get_event(db_session, event.id) is None
    assert delete_event(db_session, 999999) is False
    assert update_event(db_session, 999999, EventUpdate(title="None")) is None


# ── Incubator Card Service Tests ──────────────────────────────────────────────
def test_incubator_card_service_crud_lifecycle(db_session):
    card_data = IncubatorCardCreate(
        heading="IoT Prototyping Lab",
        subheading="Hardware & Prototyping",
        description="State of the art hardware fab lab with 3D printers and PCB milling",
        display_order=2,
    )
    card = create_incubator_card(db_session, card_data)
    assert card.id is not None

    fetched = get_incubator_card(db_session, card.id)
    assert fetched is not None
    assert fetched.heading == "IoT Prototyping Lab"

    cards = get_incubator_cards(db_session)
    assert any(c.id == card.id for c in cards)

    updated = update_incubator_card(db_session, card.id, IncubatorCardUpdate(heading="Advanced IoT Lab"))
    assert updated.heading == "Advanced IoT Lab"

    assert delete_incubator_card(db_session, card.id) is True
    assert get_incubator_card(db_session, card.id) is None
    assert delete_incubator_card(db_session, 999999) is False
    assert update_incubator_card(db_session, 999999, IncubatorCardUpdate(heading="None")) is None


# ── Page Section Service Tests ────────────────────────────────────────────────
def test_page_section_service_crud(db_session):
    sec_data = PageSectionCreate(
        page="home",
        section_key="vision_test",
        title="Empowering Founders",
        content="We provide infrastructure and mentorship.",
    )
    sec = create_section(db_session, sec_data)
    assert sec.id is not None

    home_secs = get_home_sections(db_session)
    assert any(s.section_key == "vision_test" for s in home_secs)

    updated = update_section(db_session, sec.id, PageSectionUpdate(title="Empowering Visionaries"))
    assert updated.title == "Empowering Visionaries"
    assert update_section(db_session, 999999, PageSectionUpdate(title="None")) is None


# ── Email Service Unit Tests ──────────────────────────────────────────────────
def test_email_service_smtp_config_parsing(monkeypatch):
    monkeypatch.setenv("SMTP_HOST", "smtp.example.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USER", "apikey")
    monkeypatch.setenv("SMTP_PASSWORD", "secretpass")
    monkeypatch.setenv("SMTP_FROM_EMAIL", "alerts@ahub.co")

    cfg = get_smtp_config()
    assert cfg is not None
    assert cfg["host"] == "smtp.example.com"
    assert cfg["port"] == 587
    assert cfg["user"] == "apikey"
    assert cfg["from_email"] == "alerts@ahub.co"


def test_email_service_smtp_config_missing(monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    cfg = get_smtp_config()
    assert cfg is None


def test_email_service_build_messages():
    msg = _build_msg("from@test.com", "to@test.com", "Subject", "<p>Hello</p>")
    assert msg["From"] == "from@test.com"
    assert msg["To"] == "to@test.com"
    assert msg["Subject"] == "Subject"

    subj, html = build_submission_email("Incubation", {"name": "Founder One"}, "2026-09-02")
    assert "Incubation" in subj
    assert "Founder One" in html

    subj2, html2 = build_user_confirmation_email("Founder One", "join_us", "Join Us", {"email": "founder@test.com"}, "2026-09-02")
    assert "Founder One" in html2 or "Applicant" in html2


def test_email_service_send_in_simulated_mode(monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    # When SMTP is not configured, simulated send returns True safely
    sent = send_user_confirmation_email("user@example.com", "John", "join_us", "Join Us", {}, "2026-09-02")
    assert sent is True

    admin_sent = send_submission_email("Join Us", {}, "2026-09-02")
    assert admin_sent is True

    empty_recipient = send_user_confirmation_email("", "John", "join_us", "Join Us", {}, "2026-09-02")
    assert empty_recipient is False


def test_email_service_send_with_mock_smtp(monkeypatch):
    monkeypatch.setenv("SMTP_HOST", "smtp.test.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USER", "user")
    monkeypatch.setenv("SMTP_PASSWORD", "pass")

    with patch("smtplib.SMTP") as mock_smtp:
        mock_instance = MagicMock()
        mock_smtp.return_value.__enter__.return_value = mock_instance

        sent = send_user_confirmation_email("applicant@example.com", "Alice", "pitch_to_us", "Pitch to Us", {}, "2026-09-02")
        assert sent is True
        mock_instance.starttls.assert_called_once()
        mock_instance.login.assert_called_once()
        mock_instance.send_message.assert_called_once()


def test_email_service_handles_smtp_error(monkeypatch):
    monkeypatch.setenv("SMTP_HOST", "smtp.test.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USER", "user")
    monkeypatch.setenv("SMTP_PASSWORD", "pass")

    with patch("smtplib.SMTP", side_effect=Exception("Connection refused")):
        sent = send_user_confirmation_email("applicant@example.com", "Alice", "pitch_to_us", "Pitch to Us", {}, "2026-09-02")
        assert sent is False


# ── Google Sheets Service Unit Tests ──────────────────────────────────────────
def test_google_sheets_unconfigured():
    # If no sheet ID configured for form type
    result = append_to_google_sheets("unconfigured_form", {"name": "Test"})
    assert result is False


def test_google_sheets_service_append_with_mock(monkeypatch):
    monkeypatch.setitem(
        append_to_google_sheets.__globals__["SHEET_IDS"],
        "join_us",
        "mock-sheet-id-123",
    )

    mock_sheets = MagicMock()
    with patch("app.services.google_sheets_service.get_sheets_service", return_value=mock_sheets):
        mock_append = mock_sheets.spreadsheets().values().append()
        mock_append.execute.return_value = {"updatedRows": 1}

        success = append_to_google_sheets("join_us", {"_submitted_at": "2026-09-02", "name": "Tester"})
        assert success is True
