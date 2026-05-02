from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class Group(Base):
    __tablename__ = "Groups"

    IdGroup = Column(Integer, primary_key=True, autoincrement=True)
    NameGroup = Column(String, nullable=False)
    ImageGroup = Column(String, nullable=True)
    MusicGenreId = Column(Integer, ForeignKey("MusicGenres.IdMusicGenre"), nullable=False)

    music_genre = relationship("MusicGenre", back_populates="groups")
    records = relationship("Record", back_populates="group")
