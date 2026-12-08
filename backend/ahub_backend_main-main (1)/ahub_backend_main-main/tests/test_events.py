def test_events_crud_lifecycle(client, auth_headers):
    # 1. CREATE
    payload = {
        "title": "AHUB Demo Day 2026",
        "event_date": "2026-10-15T10:00:00",
        "location": "AHUB Main Auditorium",
        "description": "Annual startup demo day and investor showcase",
        "image_url": "https://dtfhihp4ovn79.cloudfront.net/events/demoday.jpg",
    }
    create_res = client.post("/api/v1/events", json=payload, headers=auth_headers)
    assert create_res.status_code in (200, 201), create_res.text
    created = create_res.json()
    event_id = created["id"]
    assert event_id is not None

    # 2. READ (Public & Single)
    get_res = client.get(f"/api/v1/events/{event_id}")
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "AHUB Demo Day 2026"

    calendar_res = client.get("/api/public/events-calendar")
    assert calendar_res.status_code == 200

    # 3. UPDATE
    update_payload = {
        "title": "AHUB Global Demo Day 2026",
        "description": "Expanded description",
        "location": "AHUB Convention Center",
    }
    put_res = client.put(f"/api/v1/events/{event_id}", json=update_payload, headers=auth_headers)
    assert put_res.status_code == 200
    assert put_res.json()["title"] == "AHUB Global Demo Day 2026"

    # 4. DELETE
    del_res = client.delete(f"/api/v1/events/{event_id}", headers=auth_headers)
    assert del_res.status_code in (200, 204)

    # 5. Not found cases
    assert client.get(f"/api/v1/events/{event_id}").status_code == 404
    assert client.delete(f"/api/v1/events/{event_id}", headers=auth_headers).status_code == 404


def test_create_event_missing_required_title(client, auth_headers):
    res = client.post(
        "/api/v1/events",
        json={"location": "Auditorium"},
        headers=auth_headers,
    )
    assert res.status_code == 422
