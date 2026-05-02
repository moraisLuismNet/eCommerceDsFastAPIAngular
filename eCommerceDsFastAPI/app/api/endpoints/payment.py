import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.config import settings
from app.models.cart import Cart
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter()

stripe.api_key = settings.STRIPE_SECRET_KEY

class CreateCheckoutSessionDTO(BaseModel):
    orderId: int
    amount: float
    currency: str = "eur"

@router.post("/create-checkout-session")
def create_checkout_session(
    data: CreateCheckoutSessionDTO,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    from app.models.order import Order
    
    order = db.query(Order).filter(Order.IdOrder == data.orderId).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if current_user.Email.lower() != order.UserEmail.lower() and current_user.Role != "Admin":
        raise HTTPException(status_code=403, detail="Not authorized to pay for this order")
        
    if not order.order_details:
        raise HTTPException(status_code=400, detail="Order has no items")

    line_items = []
    for item in order.order_details:
        # We need a proper product title, but using a placeholder or record name if joined
        title = item.record.TitleRecord if hasattr(item, 'record') and item.record else "Music Record"
        line_items.append({
            "price_data": {
                "currency": data.currency,
                "product_data": {
                    "name": title,
                },
                "unit_amount": int(item.Price * 100),
            },
            "quantity": item.Amount,
        })

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=line_items,
            mode="payment",
            success_url=f"{settings.STRIPE_SUCCESS_URL}?session_id={{CHECKOUT_SESSION_ID}}&orderId={order.IdOrder}",
            cancel_url=f"{settings.STRIPE_CANCEL_URL}?orderId={order.IdOrder}",
            customer_email=current_user.Email,
            metadata={"order_id": str(order.IdOrder)}
        )
        return {"id": session.id, "url": session.url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ConfirmPaymentDTO(BaseModel):
    sessionId: str

@router.post("/confirm")
def confirm_payment(data: ConfirmPaymentDTO, db: Session = Depends(get_db)):
    try:
        session = stripe.checkout.Session.retrieve(data.sessionId)
        if session.payment_status in ["paid", "no_payment_required", "complete"]:
            order_id_str = getattr(session.metadata, "order_id", None) if session.metadata else None
            if order_id_str:
                from app.models.order import Order
                order_id = int(order_id_str)
                order = db.query(Order).filter(Order.IdOrder == order_id).first()
                if order and (order.Status or "").lower() != "paid":
                    order.Status = "paid"
                    db.commit()
                return {
                    "message": "Payment confirmed successfully",
                    "orderId": order_id
                }
            return {
                "message": "Payment confirmed successfully (no order attached)",
                "orderId": None
            }
        raise HTTPException(status_code=400, detail=f"Payment not paid yet. Status: {session.payment_status}")
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=f"Stripe error: {str(e)}")
    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        raise HTTPException(status_code=400, detail=f"Error: {str(e)} | Traceback: {tb}")

@router.post("/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    # sig_header = request.headers.get("stripe-signature")

    try:
        import json
        event = json.loads(payload)
        
        # In production, verify signature:
        # event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
        
        if event.get("type") == "checkout.session.completed":
            session = event["data"]["object"]
            if session.get("payment_status") == "paid":
                order_id = session.get("metadata", {}).get("order_id")
                if order_id:
                    # Update order status or clear cart logic would go here
                    pass
                    
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
