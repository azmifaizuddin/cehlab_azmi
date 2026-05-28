import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Text, Integer, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base_class import Base


class Lab(Base):
    __tablename__ = "labs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    module_id = Column(UUID(as_uuid=True), ForeignKey("modules.id"), nullable=False)
    title = Column(String, nullable=False)
    slug = Column(String, nullable=False, index=True)
    objective = Column(Text)
    instructions = Column(Text)
    hints = Column(JSON, default=list)
    order = Column(Integer, nullable=False)
    target_docker_image = Column(String, nullable=True)
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    module = relationship("Module", back_populates="labs")
    progress = relationship("UserLabProgress", back_populates="lab")
