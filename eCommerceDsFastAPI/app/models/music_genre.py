from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.db.database import Base

class MusicGenre(Base):
    __tablename__ = "MusicGenres"

    IdMusicGenre = Column(Integer, primary_key=True, autoincrement=True)
    NameMusicGenre = Column(String, nullable=False)

    groups = relationship("Group", back_populates="music_genre")
