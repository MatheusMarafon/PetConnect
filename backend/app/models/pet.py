import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, func, TEXT
from sqlalchemy.orm import relationship
from app.database import Base

class Pet(Base):
    __tablename__ = "pets"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(100), nullable=False)
    breed = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    size = Column(String(20), nullable=False)  # 'small', 'medium', 'large', 'giant'
    gender = Column(String(10), default="M", nullable=True)  # 'M' or 'F'
    photo_base64 = Column(TEXT, nullable=True)
    special_notes = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    owner = relationship("User", back_populates="pets")
    walks = relationship("Walk", back_populates="pet", cascade="all, delete-orphan")
