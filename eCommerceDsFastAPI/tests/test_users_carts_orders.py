import pytest

def test_users_list_and_delete(client, test_admin):
    # Register user to be deleted
    client.post("/api/auth/register", json={
        "email": "tobedeleted@example.com",
        "password": "password123",
        "role": "User"
    })
    
    # Get admin token
    admin_login = client.post("/api/auth/login", data={"username": test_admin.Email, "password": "adminpass123"})
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}
    
    # List users
    response = client.get("/api/users/", headers=admin_headers)
    assert response.status_code == 200
    assert any(u["Email"] == "tobedeleted@example.com" for u in response.json())
    
    # Delete user
    response = client.delete("/api/users/tobedeleted@example.com", headers=admin_headers)
    assert response.status_code == 200

def test_cart_operations(client, auth_headers, test_user):
    # Get cart for email (creates cart if missing)
    email = test_user.Email
    response = client.get(f"/api/carts/{email}", headers=auth_headers)
    assert response.status_code == 200
    cart_id = response.json()["IdCart"]
    assert cart_id is not None

def test_orders_and_payment(client, test_admin, test_user):
    # Get admin token for catalog setup
    admin_login = client.post("/api/auth/login", data={"username": test_admin.Email, "password": "adminpass123"})
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Setup catalog for order
    g_res = client.post("/api/music-genres/", json={"NameMusicGenre": "Synth"}, headers=admin_headers)
    genre_id = g_res.json()["IdMusicGenre"]
    gr_res = client.post("/api/groups/", json={"NameGroup": "Daft Punk", "MusicGenreId": genre_id}, headers=admin_headers)
    group_id = gr_res.json()["IdGroup"]
    rec_res = client.post("/api/records/", json={"TitleRecord": "Discovery", "YearOfPublication": 2001, "Price": 25.0, "Stock": 10, "GroupId": group_id}, headers=admin_headers)
    print(f"DEBUG: Record response keys: {rec_res.json().keys()}")
    print(f"DEBUG: Record response: {rec_res.json()}")
    record_id = rec_res.json()["IdRecord"]
    
    # Get user token
    user_login = client.post("/api/auth/login", data={"username": test_user.Email, "password": "testpass123"})
    user_headers = {"Authorization": f"Bearer {user_login.json()['access_token']}"}

    email = test_user.Email
    c_res = client.get(f"/api/carts/{email}", headers=user_headers)
    cart_id = c_res.json()["IdCart"]
    
    # Add item to cart
    add_res = client.post(f"/api/cart-details/add/{email}", json={"RecordId": record_id, "Amount": 1, "Price": 25.0}, headers=user_headers)
    assert add_res.status_code == 200

    # Get cart details
    details_res = client.get(f"/api/cart-details/{email}", headers=user_headers)
    assert details_res.status_code == 200
    assert len(details_res.json()) > 0

    # Create order
    order_res = client.post(f"/api/orders/create/{email}", json={
        "UserEmail": email,
        "CartId": cart_id,
        "PaymentMethod": "Credit Card",
        "Total": 25.0
    }, headers=user_headers)
    assert order_res.status_code == 200
    assert order_res.json()["Total"] == 25.0
    
    # Check email queue
    eq_res = client.get("/api/EmailQueue/", headers=admin_headers)
    assert eq_res.status_code == 200
    # There should be an order confirmation email
    assert any(eq["EmailType"] == "OrderConfirmation" for eq in eq_res.json())

    # Try Stripe session create - should fail because cart is disabled after order
    session_res = client.post("/api/Payment/create-checkout-session", headers=user_headers)
    assert session_res.status_code == 400


def _create_order_for_cancel_tests(client, db_session, test_admin, test_user):
    """Create catalog + order and return useful ids/headers."""
    from app.models.record import Record

    admin_login = client.post(
        "/api/auth/login",
        data={"username": test_admin.Email, "password": "adminpass123"},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    user_login = client.post(
        "/api/auth/login",
        data={"username": test_user.Email, "password": "testpass123"},
    )
    user_headers = {"Authorization": f"Bearer {user_login.json()['access_token']}"}

    genre_res = client.post(
        "/api/music-genres/",
        json={"NameMusicGenre": "CancelGenre"},
        headers=admin_headers,
    )
    genre_id = genre_res.json()["IdMusicGenre"]

    group_res = client.post(
        "/api/groups/",
        json={"NameGroup": "CancelGroup", "MusicGenreId": genre_id},
        headers=admin_headers,
    )
    group_id = group_res.json()["IdGroup"]

    record_res = client.post(
        "/api/records/",
        json={
            "TitleRecord": "CancelAlbum",
            "YearOfPublication": 2001,
            "Price": 25.0,
            "Stock": 10,
            "GroupId": group_id,
        },
        headers=admin_headers,
    )
    record_id = record_res.json()["IdRecord"]

    email = test_user.Email
    cart_res = client.get(f"/api/carts/{email}", headers=user_headers)
    cart_id = cart_res.json()["IdCart"]

    add_res = client.post(
        f"/api/cart-details/add/{email}",
        json={"RecordId": record_id, "Amount": 1, "Price": 25.0},
        headers=user_headers,
    )
    assert add_res.status_code == 200

    # Simulate stock already discounted by purchase flow.
    record = db_session.query(Record).filter(Record.IdRecord == record_id).first()
    record.Stock = 5
    db_session.commit()

    order_res = client.post(
        f"/api/orders/create/{email}",
        json={
            "UserEmail": email,
            "CartId": cart_id,
            "PaymentMethod": "Credit Card",
            "Total": 25.0,
        },
        headers=user_headers,
    )
    assert order_res.status_code == 200

    return {
        "admin_headers": admin_headers,
        "user_headers": user_headers,
        "order_id": order_res.json()["IdOrder"],
        "record_id": record_id,
        "email": email,
    }


def test_cancel_order_success_restores_state(client, db_session, test_admin, test_user):
    from app.models.order import Order
    from app.models.record import Record
    from app.models.user import User

    data = _create_order_for_cancel_tests(client, db_session, test_admin, test_user)

    cancel_res = client.post(
        f"/api/orders/cancel/{data['order_id']}",
        headers=data["user_headers"],
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    order = db_session.query(Order).filter(Order.IdOrder == data["order_id"]).first()
    assert order.Status == "cancelled"

    record = db_session.query(Record).filter(Record.IdRecord == data["record_id"]).first()
    assert record.Stock == 6  # 5 + 1 restored from cancelled order detail

    user = db_session.query(User).filter(User.Email == data["email"]).first()
    assert user.CartId == order.CartId


def test_cancel_order_not_found(client, auth_headers):
    res = client.post("/api/orders/cancel/999999", headers=auth_headers)
    assert res.status_code == 404


def test_cancel_order_forbidden_for_other_user(client, db_session, test_admin, test_user):
    from app.core.security import get_password_hash
    from app.models.user import User

    data = _create_order_for_cancel_tests(client, db_session, test_admin, test_user)

    other_user = User(
        Email="other@example.com",
        Password=get_password_hash("otherpass123"),
        Role="User",
        Salt=b"other_salt",
    )
    db_session.add(other_user)
    db_session.commit()

    other_login = client.post(
        "/api/auth/login",
        data={"username": other_user.Email, "password": "otherpass123"},
    )
    other_headers = {"Authorization": f"Bearer {other_login.json()['access_token']}"}

    res = client.post(f"/api/orders/cancel/{data['order_id']}", headers=other_headers)
    assert res.status_code == 403


def test_cancel_order_paid_not_allowed(client, db_session, test_admin, test_user):
    from app.models.order import Order

    data = _create_order_for_cancel_tests(client, db_session, test_admin, test_user)

    order = db_session.query(Order).filter(Order.IdOrder == data["order_id"]).first()
    order.Status = "paid"
    db_session.commit()

    res = client.post(
        f"/api/orders/cancel/{data['order_id']}",
        headers=data["user_headers"],
    )
    assert res.status_code == 400
    assert "cannot be cancelled" in res.json()["detail"]
