from sqlalchemy import Column, Integer, String, Numeric, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class Cart(Base):
    __tablename__ = "Carts"

    IdCart = Column(Integer, primary_key=True, autoincrement=True)
    UserEmail = Column(String, ForeignKey("Users.Email"), nullable=False)
    TotalPrice = Column(Numeric(10, 2), nullable=False, default=0)
    Enabled = Column(Boolean, nullable=False, default=True)

    cart_details = relationship("CartDetail", back_populates="cart", cascade="all, delete-orphan")
