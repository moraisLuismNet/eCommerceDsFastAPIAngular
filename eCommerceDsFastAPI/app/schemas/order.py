from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class OrderDetailDTO(BaseModel):
    IdOrderDetail: int
    OrderId: int
    RecordId: int
    Amount: int
    Price: float
    total: Optional[float] = None
    # Joined fields
    TitleRecord: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class OrderDTO(BaseModel):
    IdOrder: int
    OrderDate: datetime
    PaymentMethod: str
    Total: float
    UserEmail: str
    CartId: int
    Status: Optional[str] = None
    OrderDetails: Optional[List[OrderDetailDTO]] = None

    model_config = ConfigDict(from_attributes=True)

class OrderCreate(BaseModel):
    UserEmail: str
    CartId: int
    PaymentMethod: Optional[str] = "Credit Card"
    Total: float
