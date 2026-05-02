import pytest
from datetime import datetime

def test_get_email_queue_as_admin(client, admin_headers, db_session):
    """Test getting email queue as admin"""
    from app.models.email_queue import EmailQueue
    
    # Create a test email queue entry
    email = EmailQueue(
        ToEmail="test@example.com",
        Subject="Test Subject",
        Body="Test Body",
        EmailType="OrderConfirmation",
        ScheduledSendTime=datetime.now()
    )
    db_session.add(email)
    db_session.commit()
    
    response = client.get("/api/EmailQueue/", headers=admin_headers)
    assert response.status_code == 200
    assert len(response.json()) > 0

def test_get_email_queue_as_user_fails(client, auth_headers):
    """Test getting email queue as regular user fails"""
    response = client.get("/api/EmailQueue/", headers=auth_headers)
    assert response.status_code == 403

def test_create_email_queue(client, admin_headers):
    """Test creating email queue entry as admin"""
    response = client.post("/api/EmailQueue/", 
        json={
            "ToEmail": "recipient@example.com",
            "Subject": "Test Email",
            "Body": "Test email body",
            "EmailType": "OrderConfirmation",
            "ScheduledSendTime": datetime.now().isoformat()
        },
        headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["ToEmail"] == "recipient@example.com"

def test_create_email_queue_as_user_fails(client, auth_headers):
    """Test creating email queue as regular user fails"""
    response = client.post("/api/EmailQueue/", 
        json={
            "ToEmail": "recipient@example.com",
            "Subject": "Test Email",
            "Body": "Test email body",
            "EmailType": "OrderConfirmation",
            "ScheduledSendTime": datetime.now().isoformat()
        },
        headers=auth_headers
    )
    assert response.status_code == 403

def test_get_email_queue_by_id(client, admin_headers, db_session):
    """Test getting email queue entry by ID as admin"""
    from app.models.email_queue import EmailQueue
    
    email = EmailQueue(
        ToEmail="test@example.com",
        Subject="Test Subject",
        Body="Test Body",
        EmailType="OrderConfirmation",
        ScheduledSendTime=datetime.now()
    )
    db_session.add(email)
    db_session.commit()
    db_session.refresh(email)
    
    response = client.get(f"/api/EmailQueue/{email.IdEmailQueue}", headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["ToEmail"] == "test@example.com"

def test_get_email_queue_by_id_not_found(client, admin_headers):
    """Test getting non-existent email queue entry"""
    response = client.get("/api/EmailQueue/99999", headers=admin_headers)
    assert response.status_code == 404

def test_update_email_queue(client, admin_headers, db_session):
    """Test updating email queue entry as admin"""
    from app.models.email_queue import EmailQueue
    
    email = EmailQueue(
        ToEmail="test@example.com",
        Subject="Test Subject",
        Body="Test Body",
        EmailType="OrderConfirmation",
        ScheduledSendTime=datetime.now()
    )
    db_session.add(email)
    db_session.commit()
    db_session.refresh(email)
    
    response = client.put(f"/api/EmailQueue/{email.IdEmailQueue}",
        json={
            "Subject": "Updated Subject"
        },
        headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["Subject"] == "Updated Subject"

def test_delete_email_queue(client, admin_headers, db_session):
    """Test deleting email queue entry as admin"""
    from app.models.email_queue import EmailQueue
    
    email = EmailQueue(
        ToEmail="test@example.com",
        Subject="Test Subject",
        Body="Test Body",
        EmailType="OrderConfirmation",
        ScheduledSendTime=datetime.now()
    )
    db_session.add(email)
    db_session.commit()
    db_session.refresh(email)
    
    email_id = email.IdEmailQueue
    
    response = client.delete(f"/api/EmailQueue/{email_id}", headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["message"] == "Email queue deleted successfully"
