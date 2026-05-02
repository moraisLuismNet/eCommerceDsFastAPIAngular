from sqlalchemy import Column, Integer, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class OrderDetail(Base):
    __tablename__ = "OrderDetails"

    IdOrderDetail = Column(Integer, primary_key=True, autoincrement=True)
    OrderId = Column(Integer, ForeignKey("Orders.IdOrder", ondelete="CASCADE"), nullable=False)
    RecordId = Column(Integer, ForeignKey("Records.IdRecord", ondelete="RESTRICT"), nullable=False)
    Amount = Column(Integer, nullable=False)
    Price = Column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="order_details")
    record = relationship("Record")
