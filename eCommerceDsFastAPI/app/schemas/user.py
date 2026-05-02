from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    role: str = "User"
    cartId: Optional[int] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserDTO(BaseModel):
    Email: EmailStr
    Role: str = "User"
    CartId: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)
