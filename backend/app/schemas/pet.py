from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PetBase(BaseModel):
    name: str
    breed: str
    age: int
    size: str  # 'small', 'medium', 'large', 'giant'
    gender: Optional[str] = "M"  # 'M' or 'F'
    photo_base64: Optional[str] = None
    special_notes: Optional[str] = None

class PetCreate(PetBase):
    pass

class PetResponse(PetBase):
    id: str
    owner_id: str
    created_at: datetime

    class Config:
        from_attributes = True
