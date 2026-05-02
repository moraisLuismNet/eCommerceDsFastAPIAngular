from sqlalchemy import Column, Integer, String, LargeBinary
from sqlalchemy.orm import relationship
from app.db.database import Base

class User(Base):
    __tablename__ = "Users"

    Email = Column(String(100), primary_key=True, unique=True, nullable=False)
    Password = Column(String(255), nullable=False)
    Role = Column(String(50), nullable=False, default="User")
    Salt = Column(LargeBinary, nullable=False)
    CartId = Column(Integer, nullable=True) # Technically a FK but we map it directly without constraints if not in Node

    cart = relationship("Cart", foreign_keys=[CartId], primaryjoin="User.CartId == Cart.IdCart", backref="user")
