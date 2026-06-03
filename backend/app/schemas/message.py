from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MessageCreate(BaseModel):
    content: str
    receiver_id: str

class MessageResponse(BaseModel):
    id: str
    walk_id: str
    sender_id: str
    receiver_id: str
    content: str
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True
