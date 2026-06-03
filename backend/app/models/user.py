import uuid
from sqlalchemy import Column, String, DECIMAL, Boolean, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    role = Column(String(20), nullable=False)  # 'tutor' ou 'walker'
    latitude = Column(DECIMAL(9, 6), nullable=True)
    longitude = Column(DECIMAL(9, 6), nullable=True)
    address = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    pets = relationship("Pet", back_populates="owner", cascade="all, delete-orphan")
    walker_profile = relationship("WalkerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    walks_as_tutor = relationship("Walk", foreign_keys="[Walk.tutor_id]", back_populates="tutor")
    walks_as_walker = relationship("Walk", foreign_keys="[Walk.walker_id]", back_populates="walker")
    reviews_created = relationship("Review", foreign_keys="[Review.tutor_id]", back_populates="tutor")
    reviews_received = relationship("Review", foreign_keys="[Review.walker_id]", back_populates="walker")

class WalkerProfile(Base):
    __tablename__ = "walker_profiles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    bio = Column(String(500), nullable=True)
    price_per_hour = Column(DECIMAL(10, 2), nullable=False)
    is_available = Column(Boolean, default=True)
    rating_avg = Column(DECIMAL(3, 2), default=0.00)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="walker_profile")
