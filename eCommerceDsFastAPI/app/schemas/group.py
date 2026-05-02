from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any

class GroupBase(BaseModel):
    NameGroup: str
    ImageGroup: Optional[str] = None
    MusicGenreId: int

class GroupCreate(GroupBase):
    pass

class GroupUpdate(BaseModel):
    NameGroup: Optional[str] = None
    ImageGroup: Optional[str] = None
    MusicGenreId: Optional[int] = None

class GroupDTO(GroupBase):
    IdGroup: int
    NameMusicGenre: Optional[str] = None
    TotalRecords: Optional[int] = 0
    Records: Optional[List[Any]] = None

    model_config = ConfigDict(from_attributes=True)
