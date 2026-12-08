PROTECTED_ADMIN_ENDPOINTS = [
    ("/api/admin/startups", "GET"),
    ("/api/admin/board", "GET"),
    ("/api/admin/case-studies", "GET"),
    ("/api/admin/mentors", "GET"),
    ("/api/admin/team", "GET"),
    ("/api/admin/team-page", "GET"),
    ("/api/admin/press", "GET"),
    ("/api/admin/press-page", "GET"),
    ("/api/admin/vision-mission", "GET"),
    ("/api/admin/infrastructure", "GET"),
    ("/api/admin/roadmap", "GET"),
    ("/api/admin/milestones", "GET"),
    ("/api/admin/partner-items", "GET"),
    ("/api/admin/join-us/config", "GET"),
    ("/api/admin/join-us/submissions", "GET"),
    ("/api/admin/impact-metrics", "GET"),
    ("/api/admin/startup-events", "GET"),
    ("/api/admin/internship-listings", "GET"),
]

def test_admin_endpoints_require_authentication(client):
    for endpoint, method in PROTECTED_ADMIN_ENDPOINTS:
        if method == "GET":
            response = client.get(endpoint)
        elif method == "POST":
            response = client.post(endpoint, json={})
        assert response.status_code == 401, f"Endpoint {endpoint} allowed unauthenticated access (status: {response.status_code})"

def test_admin_endpoints_reject_invalid_token(client, invalid_auth_headers):
    for endpoint, method in PROTECTED_ADMIN_ENDPOINTS:
        if method == "GET":
            response = client.get(endpoint, headers=invalid_auth_headers)
        assert response.status_code == 401, f"Endpoint {endpoint} accepted invalid token"

def test_admin_endpoints_allow_authorized_admin(client, auth_headers):
    for endpoint, method in PROTECTED_ADMIN_ENDPOINTS:
        if method == "GET":
            response = client.get(endpoint, headers=auth_headers)
            assert response.status_code == 200, f"Endpoint {endpoint} failed with valid auth: {response.text}"
