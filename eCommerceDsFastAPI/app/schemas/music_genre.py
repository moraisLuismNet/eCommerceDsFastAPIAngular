from pydantic import BaseModel, ConfigDict, Field
from typing import Optional

class MusicGenreBase(BaseModel):
    NameMusicGenre: str

class MusicGenreCreate(MusicGenreBase):
    pass

class MusicGenreUpdate(BaseModel):
    NameMusicGenre: Optional[str] = None

class MusicGenreDTO(MusicGenreBase):
    IdMusicGenre: int
    TotalGroups: Optional[int] = 0
    groupCount: Optional[int] = Field(default=0, alias="TotalGroups")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
