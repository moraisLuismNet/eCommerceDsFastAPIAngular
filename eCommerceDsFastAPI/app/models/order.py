from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base

class Order(Base):
    __tablename__ = "Orders"

    IdOrder = Column(Integer, primary_key=True, autoincrement=True)
    OrderDate = Column(DateTime, nullable=False, server_default=func.now())
    PaymentMethod = Column(String, nullable=False, default="Credit Card")
    Total = Column(Numeric(10, 2), nullable=False, default=0)
    UserEmail = Column(String, ForeignKey("Users.Email"), nullable=False)
    CartId = Column(Integer, ForeignKey("Carts.IdCart"), nullable=False)
    Status = Column(String, nullable=True, default="pending")

    order_details = relationship("OrderDetail", back_populates="order", cascade="all, delete-orphan")
