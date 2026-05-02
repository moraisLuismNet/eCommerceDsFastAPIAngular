from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.cart import Cart
from app.models.user import User
from app.schemas.cart import CartDTO
from app.api.deps import get_current_user

router = APIRouter()

from typing import List

@router.get("/", response_model=List[CartDTO])
def get_carts(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Role == "Admin":
        return db.query(Cart).filter(Cart.Enabled == True, Cart.TotalPrice > 0).all()
        
    cart = None
    if current_user.CartId:
        cart = db.query(Cart).filter(Cart.IdCart == current_user.CartId).first()

    if not cart or not cart.Enabled:
        cart = Cart(UserEmail=current_user.Email, TotalPrice=0, Enabled=True)
        db.add(cart)
        db.commit()
        db.refresh(cart)
        
        current_user.CartId = cart.IdCart
        db.commit()
        
    return [cart]

@router.delete("/{id}", include_in_schema=False)
def empty_cart(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cart = db.query(Cart).filter(Cart.IdCart == id, Cart.UserEmail == current_user.Email).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
        
    for detail in cart.cart_details:
        db.delete(detail)
    cart.TotalPrice = 0
    db.commit()
    return {"message": "Cart emptied"}

@router.get("/{email}", response_model=CartDTO)
def get_user_cart_by_email(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    cart = None
    if target_user.CartId:
        cart = db.query(Cart).filter(Cart.IdCart == target_user.CartId).first()

    if not cart or not cart.Enabled:
        cart = Cart(UserEmail=email, TotalPrice=0, Enabled=True)
        db.add(cart)
        db.commit()
        db.refresh(cart)
        
        target_user.CartId = cart.IdCart
        db.commit()
            
    return cart

@router.post("/disable/{email}")
def disable_cart(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user or not target_user.CartId:
        raise HTTPException(status_code=404, detail="User or cart not found")

    cart = db.query(Cart).filter(Cart.IdCart == target_user.CartId).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
        
    cart.Enabled = False
    db.commit()
    return {"message": "Cart disabled successfully"}

@router.get("/status/{email}")
def get_cart_status(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    cart = None
    if target_user.CartId:
        cart = db.query(Cart).filter(Cart.IdCart == target_user.CartId).first()
    
    if not cart or not cart.Enabled:
        cart = Cart(UserEmail=email, TotalPrice=0, Enabled=True)
        db.add(cart)
        db.commit()
        db.refresh(cart)
        
        target_user.CartId = cart.IdCart
        db.commit()
            
    return {"enabled": cart.Enabled}

@router.post("/enable/{email}")
def enable_cart(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user or not target_user.CartId:
        raise HTTPException(status_code=404, detail="User or cart not found")

    cart = db.query(Cart).filter(Cart.IdCart == target_user.CartId).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
        
    cart.Enabled = True
    db.commit()
    return {"message": "Cart enabled successfully"}
