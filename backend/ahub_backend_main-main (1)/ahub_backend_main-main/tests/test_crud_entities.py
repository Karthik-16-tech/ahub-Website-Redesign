import pytest


# ── Board Members CRUD ────────────────────────────────────────────────────────
def test_board_members_crud_and_reorder(client, auth_headers):
    payload = {
        "name": "Prof. P. V. G. D. Prasad Reddy",
        "title": "Vice Chancellor & Chairman",
        "bio": "Eminent academician and leader of AU Incubation Council",
        "linked_in": "https://linkedin.com/in/vc-au",
        "display_order": 1,
    }
    res = client.post("/api/admin/board", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    created = res.json()
    member_id = created["id"]
    assert member_id is not None
    assert created["name"] == payload["name"]

    admin_list = client.get("/api/admin/board", headers=auth_headers)
    assert admin_list.status_code == 200
    assert any(m["id"] == member_id for m in admin_list.json())

    public_res = client.get("/api/public/board")
    assert public_res.status_code == 200
    assert any(m["id"] == member_id for m in public_res.json())

    update_res = client.put(
        f"/api/admin/board/{member_id}",
        json={"title": "Chief Patron & Chairman"},
        headers=auth_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["title"] == "Chief Patron & Chairman"

    reorder_res = client.put(
        "/api/admin/board/reorder",
        json=[{"id": member_id, "order": 5}],
        headers=auth_headers,
    )
    assert reorder_res.status_code == 200

    del_res = client.delete(f"/api/admin/board/{member_id}", headers=auth_headers)
    assert del_res.status_code in (200, 204)
    assert client.delete(f"/api/admin/board/{member_id}", headers=auth_headers).status_code == 404


# ── Mentors CRUD ──────────────────────────────────────────────────────────────
def test_mentors_crud(client, auth_headers):
    payload = {
        "name": "Dr. Sarah Connor",
        "title": "Principal Architect & DeepTech Mentor",
        "organization": "Cyberdyne Systems",
        "linked_in": "https://linkedin.com/in/sarah-connor",
        "display_order": 1,
    }
    create_res = client.post("/api/admin/mentors", json=payload, headers=auth_headers)
    assert create_res.status_code in (200, 201), create_res.text
    mentor_id = create_res.json()["id"]

    admin_res = client.get("/api/admin/mentors", headers=auth_headers)
    assert admin_res.status_code == 200
    assert any(m["id"] == mentor_id for m in admin_res.json())

    assert client.get("/api/public/mentors").status_code == 200

    update_res = client.put(f"/api/admin/mentors/{mentor_id}", json={"title": "Autonomous Systems Mentor"}, headers=auth_headers)
    assert update_res.status_code == 200
    assert update_res.json()["title"] == "Autonomous Systems Mentor"

    assert client.delete(f"/api/admin/mentors/{mentor_id}", headers=auth_headers).status_code in (200, 204)
    assert client.delete(f"/api/admin/mentors/{mentor_id}", headers=auth_headers).status_code == 404


# ── Team Members CRUD & Team Page ─────────────────────────────────────────────
def test_team_members_and_team_page(client, auth_headers):
    payload = {
        "name": "Karthik R",
        "title": "Incubation Manager",
        "tagline": "Startup Acceleration & Operations",
        "visit_link": "https://linkedin.com/in/karthik",
        "display_order": 1,
    }
    create_res = client.post("/api/admin/team", json=payload, headers=auth_headers)
    assert create_res.status_code in (200, 201), create_res.text
    member_id = create_res.json()["id"]

    admin_res = client.get("/api/admin/team", headers=auth_headers)
    assert admin_res.status_code == 200
    assert any(m["id"] == member_id for m in admin_res.json())

    assert client.get("/api/public/team").status_code == 200

    tp_res = client.put(
        "/api/admin/team-page",
        json={"title": "Our Innovation Team", "subtitle": "Minds behind āhub"},
        headers=auth_headers,
    )
    assert tp_res.status_code == 200

    assert client.delete(f"/api/admin/team/{member_id}", headers=auth_headers).status_code in (200, 204)


# ── Case Studies CRUD ─────────────────────────────────────────────────────────
def test_case_studies_crud(client, auth_headers):
    payload = {
        "title": "Scaling Solar Automation Across AP",
        "description": "Comprehensive case study on solar deployment.",
        "image_url": "https://cdn.a-hub.co/case-studies/helios.jpg",
        "visit_link": "https://heliosagrotech.com",
    }
    res = client.post("/api/admin/case-studies", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    case_id = res.json()["id"]

    assert client.get("/api/admin/case-studies", headers=auth_headers).status_code == 200
    assert client.get("/api/public/case-studies").status_code == 200

    upd = client.put(f"/api/admin/case-studies/{case_id}", json={"description": "Updated case study description"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["description"] == "Updated case study description"

    assert client.delete(f"/api/admin/case-studies/{case_id}", headers=auth_headers).status_code in (200, 204)
    assert client.delete(f"/api/admin/case-studies/{case_id}", headers=auth_headers).status_code == 404


# ── Press Items & Press Page ──────────────────────────────────────────────────
def test_press_items_and_press_page(client, auth_headers):
    payload = {
        "title": "AHUB Inks MoU with Global Tech Accelerators",
        "date": "August 2026",
        "url": "https://thehindu.com/news/ahub-mou",
        "description": "AU Incubation Council expands global partnerships.",
        "source": "The Hindu",
        "tag": "Partnership",
        "display_order": 1,
    }
    res = client.post("/api/admin/press", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    press_id = res.json()["id"]

    assert client.get("/api/admin/press", headers=auth_headers).status_code == 200
    assert client.get("/api/public/press").status_code == 200

    pp_res = client.put("/api/admin/press-page", json={"heading": "Press & Media Coverage"}, headers=auth_headers)
    assert pp_res.status_code == 200

    assert client.delete(f"/api/admin/press/{press_id}", headers=auth_headers).status_code in (200, 204)


# ── Infrastructure Items CRUD ─────────────────────────────────────────────────
def test_infrastructure_crud(client, auth_headers):
    payload = {
        "section": "labs",
        "label": "High Performance GPU Lab",
        "image_url": "https://cdn.a-hub.co/infra/gpu-lab.jpg",
        "display_order": 1,
    }
    res = client.post("/api/admin/infrastructure", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    infra_id = res.json()["id"]

    admin_res = client.get("/api/admin/infrastructure", headers=auth_headers)
    assert admin_res.status_code == 200
    assert any(i["id"] == infra_id for i in admin_res.json())
    assert client.get("/api/public/infrastructure").status_code == 200

    upd = client.put(f"/api/admin/infrastructure/{infra_id}", json={"label": "AI & HPC GPU Lab"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["label"] == "AI & HPC GPU Lab"

    assert client.delete(f"/api/admin/infrastructure/{infra_id}", headers=auth_headers).status_code in (200, 204)


# ── Milestones CRUD ───────────────────────────────────────────────────────────
def test_milestones_crud(client, auth_headers):
    payload = {
        "year_label": "2026 Milestone",
        "tagline": "Crossed 100 incubated startups generating 50Cr in revenue.",
        "image_url": "https://cdn.a-hub.co/milestones/100startups.jpg",
        "display_order": 1,
    }
    res = client.post("/api/admin/milestones", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    milestone_id = res.json()["id"]

    admin_res = client.get("/api/admin/milestones", headers=auth_headers)
    assert admin_res.status_code == 200
    assert any(m["id"] == milestone_id for m in admin_res.json())
    assert client.get("/api/public/vision-roadmap").status_code == 200

    upd = client.put(f"/api/admin/milestones/{milestone_id}", json={"tagline": "150 Startups Milestone"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["tagline"] == "150 Startups Milestone"

    assert client.delete(f"/api/admin/milestones/{milestone_id}", headers=auth_headers).status_code in (200, 204)


# ── Partner Items CRUD ────────────────────────────────────────────────────────
def test_partners_crud(client, auth_headers):
    payload = {
        "name": "Amazon Web Services",
        "category": "Cloud",
        "logo_url": "https://cdn.a-hub.co/partners/aws.png",
        "website_url": "https://aws.amazon.com",
        "description": "Providing $100k cloud credits to all incubated startups.",
        "show_in_ticker": True,
        "display_order": 1,
    }
    res = client.post("/api/admin/partner-items", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    partner_id = res.json()["id"]

    assert client.get("/api/admin/partner-items", headers=auth_headers).status_code == 200
    assert client.get("/api/public/partner-items").status_code == 200

    upd = client.put(f"/api/admin/partner-items/{partner_id}", json={"description": "$200k cloud credits"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["description"] == "$200k cloud credits"

    assert client.delete(f"/api/admin/partner-items/{partner_id}", headers=auth_headers).status_code in (200, 204)


# ── Impact Metrics CRUD ───────────────────────────────────────────────────────
def test_impact_metrics_crud(client, auth_headers):
    payload = {
        "metric_id": "capital_raised",
        "value": "120 Cr+",
        "label": "Capital Raised",
        "sub_label": "By portfolio ventures",
        "display_order": 1,
    }
    res = client.post("/api/admin/impact-metrics", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    metric_id = res.json()["id"]

    assert client.get("/api/admin/impact-metrics", headers=auth_headers).status_code == 200
    assert client.get("/api/public/impact").status_code == 200

    upd = client.put(f"/api/admin/impact-metrics/{metric_id}", json={"value": "150 Cr+"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["value"] == "150 Cr+"

    assert client.delete(f"/api/admin/impact-metrics/{metric_id}", headers=auth_headers).status_code in (200, 204)


# ── Startup Events CRUD ───────────────────────────────────────────────────────
def test_startup_events_crud(client, auth_headers):
    payload = {
        "title": "Founders Meetup Vizag",
        "month": "DEC",
        "day": "05",
        "year": "2026",
        "event_type": "Meetup",
        "location": "AHUB Rooftop Lounge",
        "time": "5:00 PM - 8:00 PM",
        "description": "Networking mixer for AP founders and angel investors.",
        "category": "all",
    }
    res = client.post("/api/admin/startup-events", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    event_id = res.json()["id"]

    assert client.get("/api/admin/startup-events", headers=auth_headers).status_code == 200
    assert client.get("/api/public/startup-events-list").status_code == 200

    upd = client.put(f"/api/admin/startup-events/{event_id}", json={"time": "6:00 PM - 9:00 PM"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["time"] == "6:00 PM - 9:00 PM"

    assert client.delete(f"/api/admin/startup-events/{event_id}", headers=auth_headers).status_code in (200, 204)


# ── Internship Listings CRUD ──────────────────────────────────────────────────
def test_internship_listings_crud(client, auth_headers):
    payload = {
        "id": "intern-agro-01",
        "companyName": "AgriSense Technologies",
        "role": "Computer Vision Intern",
        "location": "Visakhapatnam",
        "duration": "12 Weeks",
        "domain": "AI/ML",
        "status": "Active",
    }
    res = client.post("/api/admin/internship-listings", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    listing_id = res.json()["id"]

    assert client.get("/api/admin/internship-listings", headers=auth_headers).status_code == 200
    assert client.get("/api/public/internship-listings").status_code == 200

    upd = client.put(f"/api/admin/internship-listings/{listing_id}", json={"duration": "16 Weeks"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["duration"] == "16 Weeks"

    assert client.delete(f"/api/admin/internship-listings/{listing_id}", headers=auth_headers).status_code == 200


# ── Incubator Cards CRUD ──────────────────────────────────────────────────────
def test_incubator_cards_crud(client, auth_headers):
    payload = {
        "heading": "Makerspace & Prototyping",
        "subheading": "Hardware Engineering",
        "description": "Heavy machinery and 3D printing equipment.",
        "display_order": 1,
    }
    res = client.post("/api/v1/incubator-cards", json=payload, headers=auth_headers)
    assert res.status_code in (200, 201), res.text
    card_id = res.json()["id"]

    assert client.get(f"/api/v1/incubator-cards/{card_id}").status_code == 200
    assert client.get("/api/public/incubators").status_code == 200

    upd = client.put(f"/api/v1/incubator-cards/{card_id}", json={"heading": "Advanced Makerspace"}, headers=auth_headers)
    assert upd.status_code == 200
    assert upd.json()["heading"] == "Advanced Makerspace"

    assert client.delete(f"/api/v1/incubator-cards/{card_id}", headers=auth_headers).status_code in (200, 204)
