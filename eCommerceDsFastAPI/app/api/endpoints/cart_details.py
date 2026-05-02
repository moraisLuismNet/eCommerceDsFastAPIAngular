from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.cart import Cart
from app.models.cart_detail import CartDetail
from app.models.record import Record
from app.models.user import User
from app.schemas.cart import CartDetailDTO, CartDetailCreate, CartDetailRemove
from app.api.deps import get_current_user
from app.models.email_queue import EmailQueue
from app.core.config import settings
from datetime import datetime

from typing import List

router = APIRouter()

@router.get("/{email}", response_model=List[CartDetailDTO])
def get_cart_details(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = db.query(User).filter(User.Email == email).first()
    if not user or not user.CartId:
        return []
        
    details = db.query(CartDetail).filter(CartDetail.CartId == user.CartId).all()
    
    result = []
    for d in details:
        result.append({
            "IdCartDetail": d.IdCartDetail,
            "CartId": d.CartId,
            "RecordId": d.RecordId,
            "Amount": d.Amount,
            "Price": d.Price,
            "TitleRecord": d.record.TitleRecord if d.record else None,
            "ImageRecord": d.record.ImageRecord if d.record else None,
            "NameGroup": d.record.group.NameGroup if d.record and d.record.group else None,
            "Stock": d.record.Stock if d.record else None,
            "stock": d.record.Stock if d.record else None
        })
    return result

@router.post("/add/{email}", response_model=CartDetailDTO)
def add_to_cart(email: str, detail_in: CartDetailCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to modify this cart")

    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Target user not found")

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
        
    record = db.query(Record).filter(Record.IdRecord == detail_in.RecordId).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
        
    if record.Stock < detail_in.Amount:
        raise HTTPException(status_code=400, detail="Not enough stock")
    record.Stock -= detail_in.Amount
    
    if record.Stock < 5:
        # Queue low stock warning email
        admin_email = getattr(settings, 'EMAIL_ADMIN_EMAIL', 'admin@example.com')
        email_q = EmailQueue(
            ToEmail=admin_email,
            Subject=f"Low Stock Warning: {record.TitleRecord}",
            Body=f"<h1>⚠️ Low Stock Warning</h1><p>The record \"{record.TitleRecord}\" (ID: {record.IdRecord}) has a low stock: {record.Stock}</p>",
            EmailType="LowStockWarning",
            ScheduledSendTime=datetime.now()
        )
        db.add(email_q)
        
    # Check if detail exists
    detail = db.query(CartDetail).filter(
        CartDetail.CartId == cart.IdCart, 
        CartDetail.RecordId == detail_in.RecordId
    ).first()
    
    if detail:
        detail.Amount += detail_in.Amount
        detail.Price = record.Price
    else:
        detail = CartDetail(
            CartId=cart.IdCart,
            RecordId=detail_in.RecordId,
            Amount=detail_in.Amount,
            Price=record.Price
        )
        db.add(detail)
        
    db.commit()
    db.refresh(detail)
    
    # Update total price
    cart_details = db.query(CartDetail).filter(CartDetail.CartId == cart.IdCart).all()
    cart.TotalPrice = sum(d.Amount * d.Price for d in cart_details)
    db.commit()
    
    return {
        "IdCartDetail": detail.IdCartDetail,
        "CartId": detail.CartId,
        "RecordId": detail.RecordId,
        "Amount": detail.Amount,
        "Price": detail.Price,
        "TitleRecord": record.TitleRecord,
        "ImageRecord": record.ImageRecord,
        "NameGroup": record.group.NameGroup if record.group else None,
        "Stock": record.Stock,
        "stock": record.Stock
    }

@router.delete("/{email}")
def remove_from_cart(email: str, detail_in: CartDetailRemove, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to modify this cart")

    target_user = db.query(User).filter(User.Email == email).first()
    if not target_user or not target_user.CartId:
        raise HTTPException(status_code=404, detail="Cart not found")
        
    cart = db.query(Cart).filter(Cart.IdCart == target_user.CartId).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
        
    detail = db.query(CartDetail).filter(
        CartDetail.CartId == cart.IdCart,
        CartDetail.RecordId == detail_in.RecordId
    ).first()
    
    if not detail:
        return {"message": "Item already removed"}
        
    amount_to_remove = min(detail_in.Amount, detail.Amount)
    new_amount = detail.Amount - amount_to_remove
    
    if new_amount > 0:
        detail.Amount = new_amount
    else:
        db.delete(detail)
        
    # Restore stock
    record = detail.record
    if record:
        record.Stock += amount_to_remove
        
    db.commit()
    
    # Update total price
    cart_details = db.query(CartDetail).filter(CartDetail.CartId == cart.IdCart).all()
    cart.TotalPrice = sum(d.Amount * d.Price for d in cart_details)
    db.commit()
        
    return {
        "message": "Item removed from cart",
        "removedAmount": amount_to_remove,
        "currentAmount": new_amount,
        "stock": record.Stock if record else None
    }
