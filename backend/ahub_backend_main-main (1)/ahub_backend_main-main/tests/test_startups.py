def test_startup_crud_lifecycle(client, auth_headers):
    # 1. CREATE via Admin API
    payload = {
        "name": "Acme Robotics",
        "short_description": "Autonomous delivery bots",
        "founder_name": "Jane Doe",
        "category": "AI",
        "industry": "Robotics",
        "website_url": "https://acmerobotics.com",
        "funding_stage": "Seed $1M",
        "display_order": 1,
    }
    create_res = client.post("/api/admin/startups", json=payload, headers=auth_headers)
    assert create_res.status_code in (200, 201), create_res.text
    created = create_res.json()
    item_id = created["id"]
    assert item_id is not None
    assert created["name"] == "Acme Robotics"

    # 2. READ via Admin and Public
    get_res = client.get(f"/api/admin/startups/{item_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.json()["name"] == "Acme Robotics"

    public_res = client.get("/api/public/startup-portfolio")
    assert public_res.status_code == 200

    ticker_res = client.get("/api/public/startups-ticker")
    assert ticker_res.status_code == 200

    # 3. UPDATE
    update_payload = {
        "name": "Acme Robotics Corp",
        "short_description": "Updated description",
        "founder_name": "Jane Doe",
        "category": "AI & Robotics",
        "industry": "Robotics",
        "website_url": "https://acmerobotics.com",
    }
    put_res = client.put(f"/api/admin/startups/{item_id}", json=update_payload, headers=auth_headers)
    assert put_res.status_code == 200
    assert put_res.json()["name"] == "Acme Robotics Corp"

    # 4. DELETE
    del_res = client.delete(f"/api/admin/startups/{item_id}", headers=auth_headers)
    assert del_res.status_code in (200, 204)

    # 5. Not Found Cases
    assert client.get(f"/api/admin/startups/{item_id}", headers=auth_headers).status_code == 404
    assert client.delete(f"/api/admin/startups/{item_id}", headers=auth_headers).status_code == 404
    assert client.put(f"/api/admin/startups/{item_id}", json=update_payload, headers=auth_headers).status_code == 404


def test_startup_validation_missing_name(client, auth_headers):
    res = client.post("/api/admin/startups", json={"short_description": "Missing name"}, headers=auth_headers)
    assert res.status_code == 422
