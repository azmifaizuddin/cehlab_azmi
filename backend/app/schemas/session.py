from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional


class SessionResponse(BaseModel):
    id: UUID
    lab_id: UUID
    status: str
    target_url: Optional[str]
    host_port: Optional[int]
    error_message: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
