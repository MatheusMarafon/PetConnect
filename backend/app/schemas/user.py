from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from decimal import Decimal
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone: str
    role: str  # 'tutor' ou 'walker'
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    address: Optional[str] = None

class UserCreate(UserBase):
    password: str

class WalkerProfileCreate(BaseModel):
    bio: Optional[str] = None
    price_per_hour: Decimal
    is_available: Optional[bool] = True

class UserRegisterRequest(BaseModel):
    user: UserCreate
    walker_profile: Optional[WalkerProfileCreate] = None

class WalkerProfileResponse(BaseModel):
    id: str
    bio: Optional[str] = None
    price_per_hour: Decimal
    is_available: bool
    rating_avg: Decimal

    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: str
    created_at: datetime
    walker_profile: Optional[WalkerProfileResponse] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    user_id: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    bio: Optional[str] = None
    price_per_hour: Optional[Decimal] = None
    is_available: Optional[bool] = None
