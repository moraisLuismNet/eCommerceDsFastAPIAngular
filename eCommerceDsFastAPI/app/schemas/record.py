from pydantic import BaseModel, ConfigDict
from typing import Optional

class RecordBase(BaseModel):
    TitleRecord: str
    YearOfPublication: int
    ImageRecord: Optional[str] = None
    Price: float
    Stock: int = 0
    Discontinued: bool = False
    GroupId: int

class RecordCreate(RecordBase):
    pass

class RecordUpdate(BaseModel):
    TitleRecord: Optional[str] = None
    YearOfPublication: Optional[int] = None
    ImageRecord: Optional[str] = None
    Price: Optional[float] = None
    Stock: Optional[int] = None
    Discontinued: Optional[bool] = None
    GroupId: Optional[int] = None

class RecordDTO(BaseModel):
    IdRecord: int
    TitleRecord: str
    YearOfPublication: int
    ImageRecord: Optional[str] = None
    Price: float
    Stock: int = 0
    Discontinued: bool = False
    GroupId: int
    DescriptionRecord: str = ""
    NameGroup: Optional[str] = None
    PhotoName: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
