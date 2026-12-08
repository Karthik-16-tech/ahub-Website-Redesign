def test_get_page_visibility_public(client):
    res = client.get("/api/public/page-visibility")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) > 0

def test_admin_update_page_visibility(client, auth_headers):
    # Ensure seeded first
    client.get("/api/public/page-visibility")
    
    # Update page visibility
    payload = {"is_visible": False}
    res = client.put("/api/v1/page-visibility/about_team", json=payload, headers=auth_headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["page_key"] == "about_team"
    assert data["is_visible"] is False
