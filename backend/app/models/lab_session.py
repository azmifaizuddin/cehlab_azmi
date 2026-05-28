import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Integer
from sqlalchemy.dialects.postgresql import UUID
from app.db.base_class import Base


class SessionStatus(str, enum.Enum):
    starting = "starting"
    running = "running"
    stopped = "stopped"
    error = "error"


class LabSession(Base):
    __tablename__ = "lab_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    lab_id = Column(UUID(as_uuid=True), ForeignKey("labs.id"), nullable=False)
    container_id = Column(String, nullable=True)
    container_name = Column(String, nullable=True)
    status = Column(Enum(SessionStatus), default=SessionStatus.starting)
    target_url = Column(String, nullable=True)
    host_port = Column(Integer, nullable=True)
    error_message = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    stopped_at = Column(DateTime, nullable=True)
