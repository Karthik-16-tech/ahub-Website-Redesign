def test_sql_injection_payload_in_login(client):
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "' OR '1'='1", "password": "' OR '1'='1"},
    )
    assert res.status_code == 401
    assert "syntax error" not in res.text.lower()
    assert "traceback" not in res.text.lower()

def test_xss_payload_in_form_submission(client):
    payload = {
        "form_type": "join_us",
        "data": {
            "name": "<script>alert('XSS')</script>",
            "email": "test@example.com",
            "phone": "+91 9876543210",
            "purpose": "Incubate",
            "about": "<img src=x onerror=alert(1)>",
        }
    }
    res = client.post("/api/public/join-us/submit", json=payload)
    assert res.status_code in (200, 201), res.text
    assert "internal server error" not in res.text.lower()

def test_no_sensitive_secrets_leaked_in_admin_list(client, auth_headers):
    res = client.get("/api/admin/startups", headers=auth_headers)
    assert res.status_code == 200
    assert "password_hash" not in res.text
    assert "secret_key" not in res.text
