import pytest
from unittest.mock import patch, MagicMock

def test_create_checkout_session_no_order(client, auth_headers):
    """Test checkout session creation fails when order does not exist"""
    response = client.post("/api/Payment/create-checkout-session", json={"orderId": 9999, "amount": 10.0}, headers=auth_headers)
    assert response.status_code == 404
    assert "Order not found" in response.json()["detail"]

def test_create_checkout_session_empty_order(client, auth_headers, test_user, db_session):
    """Test checkout session creation fails when order has no items"""
    from app.models.order import Order
    
    # Create an empty order for the user
    order = Order(UserEmail=test_user.Email, Total=0, PaymentMethod="Stripe", CartId=1)
    db_session.add(order)
    db_session.commit()
    db_session.refresh(order)
    
    response = client.post("/api/Payment/create-checkout-session", json={"orderId": order.IdOrder, "amount": 0.0}, headers=auth_headers)
    assert response.status_code == 400
    assert "Order has no items" in response.json()["detail"]

@patch('app.api.endpoints.payment.stripe')
def test_create_checkout_session_success(mock_stripe, client, auth_headers, test_user, db_session):
    """Test checkout session creation with items in order"""
    from app.models.order import Order
    from app.models.order_detail import OrderDetail
    from app.models.record import Record
    from app.models.group import Group
    from datetime import datetime
    
    # Create a record
    group = Group(NameGroup="Test Group", MusicGenreId=1)
    db_session.add(group)
    db_session.commit()
    db_session.refresh(group)
    
    record = Record(
        TitleRecord="Test Album",
        YearOfPublication=2024,
        Price=25.0,
        Stock=10,
        GroupId=group.IdGroup
    )
    db_session.add(record)
    db_session.commit()
    db_session.refresh(record)
    
    # Setup: create order with items
    order = Order(UserEmail=test_user.Email, Total=25.0, PaymentMethod="Stripe", CartId=1)
    db_session.add(order)
    db_session.commit()
    db_session.refresh(order)
    
    # Add item to order
    order_detail = OrderDetail(
        OrderId=order.IdOrder,
        RecordId=record.IdRecord,
        Amount=1,
        Price=25.0
    )
    db_session.add(order_detail)
    db_session.commit()
    
    # Mock Stripe
    mock_session = MagicMock()
    mock_session.id = "test_session_id"
    mock_session.url = "https://stripe.com/checkout/test"
    mock_stripe.checkout.Session.create.return_value = mock_session
    
    response = client.post("/api/Payment/create-checkout-session", json={"orderId": order.IdOrder, "amount": 25.0}, headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["id"] == "test_session_id"

def test_confirm_payment_invalid_session(client):
    """Test payment confirmation with invalid session"""
    response = client.post("/api/Payment/confirm", json={"SessionId": "invalid_session"})
    assert response.status_code == 400

def test_webhook_endpoint(client):
    """Test webhook endpoint receives request"""
    import json
    
    payload = {
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "payment_status": "paid",
                "metadata": {"order_id": "123"}
            }
        }
    }
    
    response = client.post(
        "/api/Payment/webhook",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    assert response.status_code == 200
    assert response.json()["status"] == "success"
