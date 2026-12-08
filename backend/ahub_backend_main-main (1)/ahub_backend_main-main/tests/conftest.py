import os
import sys
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch
import pytest

# Ensure project root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Set test environment variables
os.environ["SECRET_KEY"] = "test-secret-key-for-testing-only-12345"
os.environ["ALGORITHM"] = "HS256"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "60"
os.environ["REFRESH_TOKEN_EXPIRE_DAYS"] = "7"

from app.database.connection import Base
from app.database.session import get_db
from app.core.security import hash_password
from app.core.jwt_handler import create_access_token, create_refresh_token
from app.models.admin import Admin, AdminRole, AdminStatus
import main

# In-memory SQLite for safe, isolated testing (Never touches production/RDS)
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def db_session():
    connection = test_engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)
    
    yield session
    
    session.close()
    if transaction.is_active:
        transaction.rollback()
    connection.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    main.app.dependency_overrides[get_db] = override_get_db
    with TestClient(main.app) as test_client:
        yield test_client
    main.app.dependency_overrides.clear()


@pytest.fixture
def test_admin(db_session):
    admin = db_session.query(Admin).filter(Admin.email == "testadmin@ahub.com").first()
    if not admin:
        admin = Admin(
            email="testadmin@ahub.com",
            password_hash=hash_password("Admin@123"),
            role=AdminRole.SUPER_ADMIN,
            status=AdminStatus.ACTIVE,
        )
        db_session.add(admin)
        db_session.commit()
        db_session.refresh(admin)
    return admin


@pytest.fixture
def test_regular_admin(db_session):
    admin = db_session.query(Admin).filter(Admin.email == "editor@ahub.com").first()
    if not admin:
        admin = Admin(
            email="editor@ahub.com",
            password_hash=hash_password("Editor@123"),
            role=AdminRole.ADMIN,
            status=AdminStatus.ACTIVE,
        )
        db_session.add(admin)
        db_session.commit()
        db_session.refresh(admin)
    return admin


@pytest.fixture
def test_inactive_admin(db_session):
    admin = db_session.query(Admin).filter(Admin.email == "inactive@ahub.com").first()
    if not admin:
        admin = Admin(
            email="inactive@ahub.com",
            password_hash=hash_password("Inactive@123"),
            role=AdminRole.ADMIN,
            status=AdminStatus.INACTIVE,
        )
        db_session.add(admin)
        db_session.commit()
        db_session.refresh(admin)
    return admin


@pytest.fixture
def auth_headers(test_admin):
    token = create_access_token({"sub": test_admin.email, "role": test_admin.role.value})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def regular_auth_headers(test_regular_admin):
    token = create_access_token({"sub": test_regular_admin.email, "role": test_regular_admin.role.value})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def invalid_auth_headers():
    return {"Authorization": "Bearer invalid.jwt.token.string"}


@pytest.fixture
def expired_auth_headers(test_admin):
    expired_time = datetime.now(timezone.utc) - timedelta(hours=2)
    token = create_access_token({"sub": test_admin.email, "exp": int(expired_time.timestamp())})
    return {"Authorization": f"Bearer {token}"}
