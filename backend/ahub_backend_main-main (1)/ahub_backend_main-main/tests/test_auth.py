import pytest
from datetime import datetime, timedelta, timezone
from jose import jwt
from app.core.config import settings
from app.core.security import verify_password, hash_password
from app.core.jwt_handler import create_access_token, create_refresh_token, verify_token


def test_password_hashing():
    raw_pass = "SecureAdmin@2026"
    hashed = hash_password(raw_pass)
    assert hashed != raw_pass
    assert verify_password(raw_pass, hashed) is True
    assert verify_password("WrongPassword", hashed) is False
    assert verify_password("", hashed) is False


def test_jwt_token_generation_and_verification():
    payload = {"sub": "admin@ahub.com", "role": "super_admin"}
    token = create_access_token(payload)
    decoded = verify_token(token)
    assert decoded is not None
    assert decoded.sub == "admin@ahub.com"


def test_jwt_token_expired_verification():
    expired_time = datetime.now(timezone.utc) - timedelta(minutes=10)
    token = jwt.encode(
        {"sub": "admin@ahub.com", "exp": int(expired_time.timestamp()), "type": "access"},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    decoded = verify_token(token)
    assert decoded is None


def test_jwt_token_invalid_signature():
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalidpayload.invalidsignature"
    decoded = verify_token(token)
    assert decoded is None


def test_login_success(client, test_admin):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "Admin@123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"
    # Never expose password or internal hash
    assert "password" not in data
    assert "password_hash" not in data


def test_login_options_cors_preflight(client):
    response = client.options(
        "/api/v1/auth/login",
        headers={"Origin": "https://a-hub.co"},
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" in response.headers


def test_login_invalid_password(client, test_admin):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "WrongPassword!"},
    )
    assert response.status_code == 401
    assert "detail" in response.json()


def test_login_nonexistent_email(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "nonexistent@example.com", "password": "AnyPassword"},
    )
    assert response.status_code == 401


def test_login_inactive_admin(client, test_inactive_admin):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": test_inactive_admin.email, "password": "Inactive@123"},
    )
    assert response.status_code == 401


def test_login_missing_fields_validation(client):
    response = client.post("/api/v1/auth/login", json={"email": "onlyemail@test.com"})
    assert response.status_code == 422


def test_refresh_token_endpoint(client, test_admin):
    refresh_token = create_refresh_token({"sub": test_admin.email})
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data


def test_refresh_token_invalid_token(client):
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "invalid.refresh.token"},
    )
    assert response.status_code == 401
    assert "detail" in response.json()


def test_refresh_token_inactive_admin(client, test_inactive_admin):
    refresh_token = create_refresh_token({"sub": test_inactive_admin.email})
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert response.status_code == 401


def test_protected_endpoint_with_expired_token(client, test_admin):
    expired_time = datetime.now(timezone.utc) - timedelta(hours=2)
    token = jwt.encode(
        {"sub": test_admin.email, "exp": int(expired_time.timestamp()), "type": "access"},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    response = client.get("/api/admin/startups", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_protected_endpoint_with_missing_auth_header(client):
    response = client.get("/api/admin/startups")
    assert response.status_code == 401


def test_protected_endpoint_with_malformed_auth_header(client):
    response = client.get("/api/admin/startups", headers={"Authorization": "NotBearer 12345"})
    assert response.status_code == 401
