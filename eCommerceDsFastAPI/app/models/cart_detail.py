from sqlalchemy import Column, Integer, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class CartDetail(Base):
    __tablename__ = "CartDetails"

    IdCartDetail = Column(Integer, primary_key=True, autoincrement=True)
    CartId = Column(Integer, ForeignKey("Carts.IdCart", ondelete="CASCADE"), nullable=False)
    RecordId = Column(Integer, ForeignKey("Records.IdRecord"), nullable=False)
    Amount = Column(Integer, nullable=False, default=1)
    Price = Column(Numeric(10, 2), nullable=False)

    cart = relationship("Cart", back_populates="cart_details")
    record = relationship("Record")

    @property
    def TitleRecord(self):
        return self.record.TitleRecord if self.record else None

    @property
    def ImageRecord(self):
        return self.record.ImageRecord if self.record else None

    @property
    def NameGroup(self):
        return self.record.group.NameGroup if self.record and self.record.group else None
