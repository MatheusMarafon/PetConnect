import uuid
from sqlalchemy import Column, String, Integer, DECIMAL, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.database import Base

class Walk(Base):
    __tablename__ = "walks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    tutor_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    walker_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pet_id = Column(String(36), ForeignKey("pets.id", ondelete="CASCADE"), nullable=False)
    scheduled_at = Column(DateTime(timezone=True), nullable=False)
    duration_minutes = Column(Integer, default=60, nullable=False)
    status = Column(String(20), default="pending", nullable=False)  # 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'
    price = Column(DECIMAL(10, 2), nullable=False)
    payment_status = Column(String(20), default="pending", nullable=False)
    started_at = Column(DateTime(timezone=True), nullable=True)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    report_photo = Column(String, nullable=True)
    report_notes = Column(String, nullable=True)
    route_coordinates = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    tutor = relationship("User", foreign_keys=[tutor_id], back_populates="walks_as_tutor")
    walker = relationship("User", foreign_keys=[walker_id], back_populates="walks_as_walker")
    pet = relationship("Pet", back_populates="walks")
    review = relationship("Review", back_populates="walk", uselist=False, cascade="all, delete-orphan")
