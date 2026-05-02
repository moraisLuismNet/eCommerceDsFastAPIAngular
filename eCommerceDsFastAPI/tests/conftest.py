import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import os
import sys
from pathlib import Path

# Add project root to Python path
sys.path.insert(0, str(Path(__file__).parent.parent))

from main import app
from app.db.database import Base, get_db
from app.core.security import get_password_hash, create_access_token
from app.models.user import User

# Import all models to ensure Base.metadata has all tables registered
from app.models.user import User
from app.models.cart import Cart
from app.models.cart_detail import CartDetail
from app.models.group import Group
from app.models.music_genre import MusicGenre
from app.models.record import Record
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.email_queue import EmailQueue

# Setup in-memory SQLite for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session")
def db_engine():
    # Create tables once per session
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def db_session(db_engine):
    """
    Creates a fresh sqlalchemy session for each test that operates in a
    transaction. The transaction is rolled back at the end of each test ensuring
    a clean state.
    """
    connection = db_engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)
    
    yield session
    
    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        yield db_session
            
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()

@pytest.fixture(scope="function")
def test_user(db_session):
    """Create a regular test user"""
    user = User(
        Email="test@example.com",
        Password=get_password_hash("testpass123"),
        Role="User",
        Salt=b"test_salt"
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user

@pytest.fixture(scope="function")
def test_admin(db_session):
    """Create an admin test user"""
    admin = User(
        Email="admin@example.com",
        Password=get_password_hash("adminpass123"),
        Role="Admin",
        Salt=b"admin_salt"
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin

@pytest.fixture(scope="function")
def user_token(test_user):
    """Create a valid JWT token for the test user"""
    return create_access_token(subject=test_user.Email)

@pytest.fixture(scope="function")
def admin_token(test_admin):
    """Create a valid JWT token for the test admin"""
    return create_access_token(subject=test_admin.Email)

@pytest.fixture(scope="function")
def auth_headers(user_token):
    """Return headers with user authentication"""
    return {"Authorization": f"Bearer {user_token}"}

@pytest.fixture(scope="function")
def admin_headers(admin_token):
    """Return headers with admin authentication"""
    return {"Authorization": f"Bearer {admin_token}"}
