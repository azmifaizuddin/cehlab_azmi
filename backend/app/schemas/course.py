from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional


class CourseCard(BaseModel):
    id: UUID
    title: str
    slug: str
    description: Optional[str]
    module_count: int
    total_labs: int
    completed_labs: int

    class Config:
        from_attributes = True


class ModuleCard(BaseModel):
    id: UUID
    title: str
    slug: str
    description: Optional[str]
    order: int
    total_labs: int
    completed_labs: int


class CourseDetail(BaseModel):
    id: UUID
    title: str
    slug: str
    description: Optional[str]
    modules: list[ModuleCard]
    total_labs: int
    completed_labs: int


class LabCard(BaseModel):
    id: UUID
    title: str
    slug: str
    objective: Optional[str]
    order: int
    status: str
    has_target: bool


class ModuleDetail(BaseModel):
    id: UUID
    title: str
    slug: str
    description: Optional[str]
    order: int
    course_title: str
    course_slug: str
    labs: list[LabCard]
    total_labs: int
    completed_labs: int


class LabDetail(BaseModel):
    id: UUID
    title: str
    slug: str
    objective: Optional[str]
    instructions: Optional[str]
    hints: list
    order: int
    status: str
    has_target: bool
    module_title: str
    module_slug: str
    course_title: str
    course_slug: str


class ProgressRequest(BaseModel):
    status: str


class ProgressResponse(BaseModel):
    lab_id: UUID
    status: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
