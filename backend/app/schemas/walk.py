from pydantic import BaseModel
from typing import Optional
from decimal import Decimal
from datetime import datetime
from app.schemas.pet import PetResponse

class WalkBase(BaseModel):
    walker_id: str
    pet_id: str
    scheduled_at: datetime
    duration_minutes: Optional[int] = 60

class WalkCreate(WalkBase):
    pass

class WalkComplete(BaseModel):
    report_photo: Optional[str] = None
    report_notes: Optional[str] = None
    route_coordinates: Optional[str] = None

class WalkResponse(BaseModel):
    id: str
    tutor_id: str
    walker_id: str
    pet_id: str
    scheduled_at: datetime
    duration_minutes: int
    status: str
    price: Decimal
    payment_status: str
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    report_photo: Optional[str] = None
    report_notes: Optional[str] = None
    route_coordinates: Optional[str] = None
    created_at: datetime
    pet: Optional[PetResponse] = None
    tutor_name: Optional[str] = None
    tutor_phone: Optional[str] = None
    walker_name: Optional[str] = None
    walker_phone: Optional[str] = None

    class Config:
        from_attributes = True
