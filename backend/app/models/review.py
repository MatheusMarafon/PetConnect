import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.database import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    walk_id = Column(String(36), ForeignKey("walks.id", ondelete="CASCADE"), unique=True, nullable=False)
    tutor_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    walker_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1 a 5
    comment = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    walk = relationship("Walk", back_populates="review")
    tutor = relationship("User", foreign_keys=[tutor_id], back_populates="reviews_created")
    walker = relationship("User", foreign_keys=[walker_id], back_populates="reviews_received")
