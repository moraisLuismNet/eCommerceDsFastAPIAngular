from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.user import User
from app.models.order import Order
from app.schemas.user import UserDTO
from app.api.deps import get_current_active_admin

router = APIRouter()

@router.get("/", response_model=List[UserDTO])
def read_users(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_admin),
):
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@router.delete("/{email}")
def delete_user(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    user = db.query(User).filter(User.Email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Delete associated orders first to satisfy FK constraints
    db.query(Order).filter(Order.UserEmail == email).delete()
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}
