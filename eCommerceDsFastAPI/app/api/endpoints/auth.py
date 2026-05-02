from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import Any
import json

from app.db.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User
from app.schemas.user import UserCreate, UserDTO
from app.schemas.token import Token

router = APIRouter()

@router.post("/register", response_model=UserDTO)
def register(user_in: UserCreate, db: Session = Depends(get_db)) -> Any:
    user = db.query(User).filter(User.Email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    hashed_password = get_password_hash(user_in.password)
    user = User(
        Email=user_in.email,
        Password=hashed_password,
        Role=user_in.role,
        Salt=b'salt_not_used_in_bcrypt',
        CartId=None
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/login", response_model=Token)
async def login(
    request: Request,
    db: Session = Depends(get_db)
) -> Any:
    # First try to parse as form data (OAuth2PasswordRequestForm / data=)
    username = None
    password = None
    
    try:
        form_data = await request.form()
        if form_data:
            # Try OAuth2PasswordRequestForm first
            try:
                oauth_form = OAuth2PasswordRequestForm(form_data)
                username = oauth_form.username
                password = oauth_form.password
            except Exception:
                # Fallback: get fields directly from form
                username = form_data.get('username') or form_data.get('email')
                password = form_data.get('password')
    except Exception:
        pass
    
    # If not found in form data, try JSON body
    if not username or not password:
        try:
            body_text = await request.body()
            if body_text:
                body = json.loads(body_text)
                username = body.get('username') or body.get('email')
                password = body.get('password')
        except (json.JSONDecodeError, UnicodeDecodeError, Exception):
            pass
    
    if not username or not password:
        raise HTTPException(
            status_code=422,
            detail="Missing username/email and password"
        )

    user = db.query(User).filter(User.Email == username).first()
    if not user or not verify_password(password, user.Password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    access_token_expires = timedelta(days=1)
    access_token = create_access_token(
        subject=user.Email, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": 86400,
        "user": {"Email": user.Email, "Role": user.Role, "CartId": user.CartId}
    }