from pydantic import BaseModel, ConfigDict
from typing import Optional, List

class CartDetailDTO(BaseModel):
    IdCartDetail: int
    CartId: int
    RecordId: int
    Amount: int
    Price: float
    # Joined fields
    TitleRecord: Optional[str] = None
    ImageRecord: Optional[str] = None
    NameGroup: Optional[str] = None
    Stock: Optional[int] = None
    stock: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)

class CartDetailCreate(BaseModel):
    RecordId: int
    Amount: int
    Price: float

class CartDetailRemove(BaseModel):
    RecordId: int
    Amount: int

class CartDTO(BaseModel):
    IdCart: int
    UserEmail: str
    TotalPrice: float
    Enabled: bool
    cart_details: Optional[List[CartDetailDTO]] = None

    model_config = ConfigDict(from_attributes=True)
