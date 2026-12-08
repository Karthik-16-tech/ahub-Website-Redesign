import pytest
import io


ALL_FORM_TYPES = [
    "join_us",
    "incubation",
    "pitch_to_us",
    "startup_registration",
    "event_registration",
    "internship_registration",
]


@pytest.mark.parametrize("form_type", ALL_FORM_TYPES)
def test_get_public_form_config_all_types(client, form_type):
    res = client.get(f"/api/public/join-us/config?form_type={form_type}")
    assert res.status_code == 200
    data = res.json()
    assert data["form_type"] == form_type
    assert "fields" in data
    assert len(data["fields"]) > 0


def test_get_public_form_config_invalid_type(client):
    res = client.get("/api/public/join-us/config?form_type=unsupported_form_type")
    assert res.status_code == 422


# ── Form Submissions ──────────────────────────────────────────────────────────
def test_submit_join_us_form(client):
    payload = {
        "form_type": "join_us",
        "data": {
            "name": "Kiran Kumar",
            "email": "kiran@example.com",
            "phone": "+91 9876543210",
            "purpose": "Incubate",
            "about": "Building sustainable packaging from agricultural waste.",
        },
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["status"] == "success"
    assert "id" in data


def test_submit_pitch_to_us_with_alias_fields(client):
    payload = {
        "form_type": "pitch_to_us",
        "data": {
            # Uses 'name' as alias for 'founder_name'
            "name": "Priya Sharma",
            "email": "priya@deepflow.io",
            "phone": "+91 9898989898",
            "startup_name": "DeepFlow AI",
            "industry": "Artificial Intelligence",
            "stage": "Early Traction",
            "problem_statement": "Manual code refactoring in legacy banking systems.",
            "solution": "Automated AST transformation engine.",
            "pitch_deck": "https://cdn.a-hub.co/decks/deepflow.pdf",
        },
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code == 201, res.text
    assert res.json()["status"] == "success"


def test_submit_incubation_form(client):
    payload = {
        "form_type": "incubation",
        "data": {
            "startup_name": "HydroGen AP",
            "founder_name": "Vikram Seth",
            "founders": "Vikram Seth, Anita Sen",
            "address": "AU Innovation Bay, Andhra University, Visakhapatnam",
            "email": "vikram@hydrogenap.com",
            "contact": "+91 9123456789",
            "spoc_name": "Vikram Seth",
            "spoc_contact": "+91 9123456789",
            "cofounder_details": "Anita Sen - Tech Lead",
            "startup_logo": "https://cdn.a-hub.co/logos/hydrogen.png",
        },
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code == 201, res.text
    assert res.json()["status"] == "success"


def test_submit_form_missing_required_field(client):
    payload = {
        "form_type": "join_us",
        "data": {
            "name": "Incomplete User",
            # missing email, phone, purpose, about
        },
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code == 422
    assert "required" in res.text.lower()


def test_submit_form_invalid_type(client):
    payload = {
        "form_type": "fake_form_type",
        "data": {"name": "Test"},
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code == 400


# ── Admin Submissions Listing, Pagination & Search ────────────────────────────
def test_admin_list_submissions_with_filters(client, auth_headers):
    # Ensure a submission exists
    client.post(
        "/api/public/join-us/submit",
        json={
            "form_type": "join_us",
            "data": {
                "name": "Searchable Founder",
                "email": "searchable@example.com",
                "phone": "+91 9999999999",
                "purpose": "Invest",
                "about": "Angel investor looking for early ventures.",
            },
        },
    )

    # 1. Basic listing
    res = client.get("/api/admin/join-us/submissions?form_type=join_us", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "submissions" in data
    assert data["total"] >= 1
    assert data["page"] == 1

    # 2. Search query filter
    search_res = client.get(
        "/api/admin/join-us/submissions?form_type=join_us&search=Searchable",
        headers=auth_headers,
    )
    assert search_res.status_code == 200
    search_data = search_res.json()
    assert any("Searchable" in str(s["data"]) for s in search_data["submissions"])

    # 3. Status filter
    status_res = client.get(
        "/api/admin/join-us/submissions?form_type=join_us&status=new",
        headers=auth_headers,
    )
    assert status_res.status_code == 200


# ── Admin Single Submission & Delete ──────────────────────────────────────────
def test_admin_get_and_delete_submission(client, auth_headers):
    # Create submission
    sub_res = client.post(
        "/api/public/join-us/submit",
        json={
            "form_type": "join_us",
            "data": {
                "name": "Delete Target",
                "email": "delete.target@example.com",
                "phone": "+91 9888877777",
                "purpose": "Volunteer",
                "about": "Volunteer candidate.",
            },
        },
    )
    sub_id = sub_res.json()["id"]

    # Get single submission
    get_res = client.get(f"/api/admin/join-us/submissions/{sub_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.json()["id"] == sub_id

    # Delete submission
    del_res = client.delete(f"/api/admin/join-us/submissions/{sub_id}", headers=auth_headers)
    assert del_res.status_code == 204

    # Verify 404
    assert client.get(f"/api/admin/join-us/submissions/{sub_id}", headers=auth_headers).status_code == 404
    assert client.delete(f"/api/admin/join-us/submissions/{sub_id}", headers=auth_headers).status_code == 404


# ── Admin CSV & Excel Exports ─────────────────────────────────────────────────
def test_admin_export_submissions_csv(client, auth_headers):
    res = client.get("/api/admin/join-us/submissions/export/csv?form_type=join_us", headers=auth_headers)
    assert res.status_code == 200
    assert "text/csv" in res.headers["content-type"]
    assert "attachment;" in res.headers["content-disposition"]
    assert "id,form_type,status" in res.text


def test_admin_export_submissions_excel(client, auth_headers):
    res = client.get("/api/admin/join-us/submissions/export/excel?form_type=join_us", headers=auth_headers)
    assert res.status_code == 200
    assert "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" in res.headers["content-type"]
    assert "attachment;" in res.headers["content-disposition"]
    assert len(res.content) > 0


# ── Form Config Update ────────────────────────────────────────────────────────
def test_admin_update_form_config(client, auth_headers):
    update_payload = {
        "title": "Custom Join Us Form",
        "subtitle": "Join our thriving ecosystem",
        "submit_button_text": "Send Application Now",
    }
    res = client.put(
        "/api/admin/join-us/config?form_type=join_us",
        json=update_payload,
        headers=auth_headers,
    )
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Custom Join Us Form"
    assert data["submit_button_text"] == "Send Application Now"
