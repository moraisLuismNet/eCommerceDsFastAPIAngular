from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.record import Record
from app.models.group import Group
from app.models.email_queue import EmailQueue
from app.schemas.record import RecordDTO, RecordCreate, RecordUpdate
from app.core.config import settings
from datetime import datetime

router = APIRouter()

@router.get("/", response_model=List[RecordDTO])
def get_records(db: Session = Depends(get_db)):
    records = db.query(Record).all()
    # Manual population of joined field
    for r in records:
        if r.group:
            r.NameGroup = r.group.NameGroup
    return records

@router.get("/group/{groupId}", response_model=List[RecordDTO])
def get_records_by_group(groupId: int, db: Session = Depends(get_db)):
    records = db.query(Record).filter(Record.GroupId == groupId).all()
    for r in records:
        if r.group:
            r.NameGroup = r.group.NameGroup
    return records

@router.get("/{id}", response_model=RecordDTO)
def get_record(id: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.IdRecord == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    if record.group:
        record.NameGroup = record.group.NameGroup
    return record

@router.post("/", response_model=RecordDTO)
def create_record(record_in: RecordCreate, db: Session = Depends(get_db)):
    record = Record(**record_in.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@router.put("/{id}", response_model=RecordDTO)
def update_record(id: int, record_in: RecordUpdate, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.IdRecord == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    
    update_data = record_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)
        
    db.commit()
    db.refresh(record)
    return record

@router.delete("/{id}")
def delete_record(id: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.IdRecord == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Record deleted successfully"}

@router.put("/{id}/updateStock/{amount}")
def update_record_stock(id: int, amount: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.IdRecord == id).with_for_update().first()
    if not record:
        raise HTTPException(status_code=404, detail=f"Record with ID {id} not found")
        
    new_stock = record.Stock + amount
    if new_stock < 0:
        raise HTTPException(status_code=400, detail="Insufficient stock available")
        
    record.Stock = new_stock
    
    if new_stock < 5:
        # Queue low stock warning email
        admin_email = getattr(settings, 'EMAIL_ADMIN_EMAIL', 'admin@example.com')
        email_q = EmailQueue(
            ToEmail=admin_email,
            Subject=f"Low Stock Warning: {record.TitleRecord}",
            Body=f"<h1>⚠️ Low Stock Warning</h1><p>The record \"{record.TitleRecord}\" (ID: {id}) has a low stock: {new_stock}</p>",
            EmailType="LowStockWarning",
            ScheduledSendTime=datetime.now()
        )
        db.add(email_q)
        
    db.commit()
    db.refresh(record)
    
    if record.group:
        record.NameGroup = record.group.NameGroup
        
    return {
        "newStock": new_stock,
        "record": record
    }
