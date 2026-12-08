def test_404_not_found_returns_clean_json(client):
    res = client.get("/api/nonexistent-endpoint-path-12345")
    assert res.status_code == 404
    data = res.json()
    assert "detail" in data
    assert "traceback" not in res.text.lower()

def test_422_validation_error_on_bad_json(client):
    res = client.post(
        "/api/v1/auth/login",
        content="not-a-valid-json",
        headers={"Content-Type": "application/json"},
    )
    assert res.status_code == 422
    assert "traceback" not in res.text.lower()
