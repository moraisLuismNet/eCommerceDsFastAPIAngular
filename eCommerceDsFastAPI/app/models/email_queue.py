from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.db.database import Base

class EmailQueue(Base):
    __tablename__ = "EmailQueues"

    IdEmailQueue = Column(Integer, primary_key=True, autoincrement=True)
    ToEmail = Column(String(255), nullable=False)
    Subject = Column(String(255), nullable=False)
    Body = Column(Text, nullable=False)
    EmailType = Column(String(50), nullable=False)
    ScheduledSendTime = Column(DateTime, nullable=False)
    SentAt = Column(DateTime, nullable=True)
    ErrorMessage = Column(String(1000), nullable=True, default="")
    CreatedAt = Column(DateTime, nullable=False, server_default=func.now())
    OrderId = Column(Integer, nullable=True)
    Metadata = Column(String(2000), nullable=True)
