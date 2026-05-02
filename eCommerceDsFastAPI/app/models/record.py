from sqlalchemy import Column, Integer, String, Numeric, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class Record(Base):
    __tablename__ = "Records"

    IdRecord = Column(Integer, primary_key=True, autoincrement=True)
    TitleRecord = Column(String, nullable=False)
    YearOfPublication = Column(Integer, nullable=False)
    ImageRecord = Column(String, nullable=True)
    Price = Column(Numeric(10, 2), nullable=False)
    Stock = Column(Integer, nullable=False, default=0)
    Discontinued = Column(Boolean, nullable=False, default=False)
    GroupId = Column(Integer, ForeignKey("Groups.IdGroup"), nullable=False)

    group = relationship("Group", back_populates="records")
