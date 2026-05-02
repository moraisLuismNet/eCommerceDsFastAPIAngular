from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Any

from app.db.database import get_db
from app.models.email_queue import EmailQueue
from app.api.deps import get_current_active_admin

router = APIRouter()

@router.get("/")
def get_email_queue(db: Session = Depends(get_db), current_user: Any = Depends(get_current_active_admin)):
    queue = db.query(EmailQueue).order_by(EmailQueue.CreatedAt.desc()).limit(100).all()
    return queue

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class EmailQueueCreate(BaseModel):
    ToEmail: str
    Subject: str
    Body: str
    EmailType: str
    ScheduledSendTime: datetime
    OrderId: Optional[int] = None
    Metadata: Optional[str] = None

class EmailQueueUpdate(BaseModel):
    ToEmail: Optional[str] = None
    Subject: Optional[str] = None
    Body: Optional[str] = None
    EmailType: Optional[str] = None
    ScheduledSendTime: Optional[datetime] = None
    SentAt: Optional[datetime] = None
    ErrorMessage: Optional[str] = None
    OrderId: Optional[int] = None
    Metadata: Optional[str] = None

@router.post("/")
def create_email_queue(email_in: EmailQueueCreate, db: Session = Depends(get_db), current_user: Any = Depends(get_current_active_admin)):
    db_email = EmailQueue(
        ToEmail=email_in.ToEmail,
        Subject=email_in.Subject,
        Body=email_in.Body,
        EmailType=email_in.EmailType,
        ScheduledSendTime=email_in.ScheduledSendTime,
        OrderId=email_in.OrderId,
        Metadata=email_in.Metadata
    )
    db.add(db_email)
    db.commit()
    db.refresh(db_email)
    return db_email

@router.get("/{id}")
def get_email_queue_by_id(id: int, db: Session = Depends(get_db), current_user: Any = Depends(get_current_active_admin)):
    email_queue = db.query(EmailQueue).filter(EmailQueue.IdEmailQueue == id).first()
    if not email_queue:
        raise HTTPException(status_code=404, detail="Email queue not found")
    return email_queue

@router.put("/{id}")
def update_email_queue(id: int, email_in: EmailQueueUpdate, db: Session = Depends(get_db), current_user: Any = Depends(get_current_active_admin)):
    email_queue = db.query(EmailQueue).filter(EmailQueue.IdEmailQueue == id).first()
    if not email_queue:
        raise HTTPException(status_code=404, detail="Email queue not found")
        
    update_data = email_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(email_queue, field, value)
        
    db.commit()
    db.refresh(email_queue)
    return email_queue

@router.delete("/{id}")
def delete_email_queue(id: int, db: Session = Depends(get_db), current_user: Any = Depends(get_current_active_admin)):
    email_queue = db.query(EmailQueue).filter(EmailQueue.IdEmailQueue == id).first()
    if not email_queue:
        raise HTTPException(status_code=404, detail="Email queue not found")
        
    db.delete(email_queue)
    db.commit()
    return {"message": "Email queue deleted successfully"}
