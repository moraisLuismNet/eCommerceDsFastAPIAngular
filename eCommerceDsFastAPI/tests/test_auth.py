def test_register_user(client):
    response = client.post("/api/auth/register", json={
        "email": "newuser@example.com",
        "password": "password123",
        "role": "User"
    })
    assert response.status_code == 200
    assert response.json()["Email"] == "newuser@example.com"

def test_register_duplicate_user(client):
    # Register first user
    client.post("/api/auth/register", json={
        "email": "duplicate@example.com",
        "password": "password123",
        "role": "User"
    })
    
    # Try to register same email again
    response = client.post("/api/auth/register", json={
        "email": "duplicate@example.com",
        "password": "password123",
        "role": "User"
    })
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_login_user(client):
    # First register
    client.post("/api/auth/register", json={
        "email": "login@example.com",
        "password": "password123",
        "role": "User"
    })
    
    # Then login (using form data for OAuth2)
    response = client.post("/api/auth/login", data={
        "username": "login@example.com",
        "password": "password123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"

def test_login_invalid_credentials(client):
    response = client.post("/api/auth/login", data={
        "username": "nonexistent@example.com",
        "password": "wrongpassword"
    })
    # Returns 400 if credentials are wrong, or 422 if validation fails
    assert response.status_code in [400, 422]
    if response.status_code == 400:
        assert "Incorrect email or password" in response.json()["detail"]

def test_login_with_json_body(client):
    """Test login using JSON body (Angular client format)"""
    # First register
    client.post("/api/auth/register", json={
        "email": "jsonlogin@example.com",
        "password": "password123",
        "role": "User"
    })
    
    # Then login using JSON format (with email and password fields)
    response = client.post("/api/auth/login", json={
        "email": "jsonlogin@example.com",
        "password": "password123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"
    assert response.json()["user"]["Email"] == "jsonlogin@example.com"

def test_login_with_role_field(client):
    """Test login using JSON body with role field (Angular client passes role)"""
    client.post("/api/auth/register", json={
        "email": "rolelogin@example.com",
        "password": "password123",
        "role": "User"
    })
    
    # Login with role field (role is ignored server-side)
    response = client.post("/api/auth/login", json={
        "email": "rolelogin@example.com",
        "password": "password123",
        "role": "User"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"
