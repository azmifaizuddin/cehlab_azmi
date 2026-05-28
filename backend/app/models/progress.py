import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base_class import Base


class LabStatus(str, enum.Enum):
    not_started = "not_started"
    in_progress = "in_progress"
    completed = "completed"


class UserLabProgress(Base):
    __tablename__ = "user_lab_progress"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    lab_id = Column(UUID(as_uuid=True), ForeignKey("labs.id"), nullable=False)
    status = Column(Enum(LabStatus), default=LabStatus.not_started)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    lab = relationship("Lab", back_populates="progress")
