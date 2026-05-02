from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.db.database import get_db
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.cart import Cart
from app.models.user import User
from app.models.email_queue import EmailQueue
from app.schemas.order import OrderDTO, OrderCreate
from app.api.deps import get_current_user, get_current_active_admin

router = APIRouter()

@router.get("/", response_model=List[OrderDTO])
def get_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    orders = db.query(Order).all()
    for order in orders:
        order.OrderDetails = order.order_details
        for detail in order.OrderDetails:
            if detail.record:
                detail.TitleRecord = detail.record.TitleRecord
            detail.total = float(detail.Amount) * float(detail.Price)
    return orders

@router.get("/{email}", response_model=List[OrderDTO])
def get_orders_by_email(email: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to view these orders")
        
    orders = db.query(Order).filter(Order.UserEmail == email).all()
    for order in orders:
        order.OrderDetails = order.order_details
        for detail in order.OrderDetails:
            if detail.record:
                detail.TitleRecord = detail.record.TitleRecord
            detail.total = float(detail.Amount) * float(detail.Price)
    return orders

@router.post("/create/{email}", response_model=OrderDTO)
def create_order(email: str, order_in: OrderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.Email.lower() != email.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to create an order for this user")

    cart = db.query(Cart).filter(Cart.IdCart == order_in.CartId, Cart.UserEmail == email).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    if not cart.cart_details:
        raise HTTPException(status_code=400, detail="Cannot create order from an empty cart")

    order = Order(
        OrderDate=datetime.now(),
        PaymentMethod=order_in.PaymentMethod,
        Total=order_in.Total,
        UserEmail=email,
        CartId=cart.IdCart,
        Status="pending"
    )
    db.add(order)
    db.flush()
    
    # Create details and queue email
    for c_detail in cart.cart_details:
        o_detail = OrderDetail(
            OrderId=order.IdOrder,
            RecordId=c_detail.RecordId,
            Amount=c_detail.Amount,
            Price=c_detail.Price
        )
        db.add(o_detail)
        
    # Send confirmation email
    email_q = EmailQueue(
        ToEmail=email,
        Subject=f"Order Confirmation #{order.IdOrder}",
        Body=f"Thank you for your order! Total: {order.Total}",
        EmailType="OrderConfirmation",
        ScheduledSendTime=datetime.now(),
        OrderId=order.IdOrder
    )
    db.add(email_q)
    
    # Disable cart
    cart.Enabled = False
    
    # Auto-create a new active cart so the user isn't banned from buying
    new_cart = Cart(UserEmail=email, TotalPrice=0, Enabled=True)
    db.add(new_cart)
    db.flush()
    
    # If the user is buying for themselves, update their session
    if current_user.Email.lower() == email.lower():
        current_user.CartId = new_cart.IdCart
    else:
        target_user = db.query(User).filter(User.Email == email).first()
        if target_user:
            target_user.CartId = new_cart.IdCart
            
    db.commit()
    db.refresh(order)
    order.OrderDetails = order.order_details
    for detail in order.OrderDetails:
        if detail.record:
            detail.TitleRecord = detail.record.TitleRecord
        detail.total = float(detail.Amount) * float(detail.Price)
    return order

@router.post("/cancel/{order_id}")
def cancel_order(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.IdOrder == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.Email.lower() != order.UserEmail.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to cancel this order")

    if (order.Status or "").lower() == "cancelled":
        return {"message": "Order already cancelled", "orderId": order.IdOrder, "status": order.Status}

    if (order.Status or "").lower() == "paid":
        raise HTTPException(status_code=400, detail="Paid orders cannot be cancelled")

    # Restore stock for records included in the order.
    for detail in order.order_details:
        if detail.record:
            detail.record.Stock += detail.Amount

    # Re-enable cart and reattach it to the user session.
    cart = db.query(Cart).filter(Cart.IdCart == order.CartId).first()
    if cart:
        cart.Enabled = True
        target_user = db.query(User).filter(User.Email == order.UserEmail).first()
        if target_user:
            target_user.CartId = cart.IdCart

    order.Status = "cancelled"
    db.commit()

    return {"message": "Order cancelled successfully", "orderId": order.IdOrder, "status": order.Status}
