from app.db.base_class import Base

# Import semua models agar terdaftar ke Base.metadata (dibutuhkan create_all dan Alembic)
from app.models.user import User  # noqa
from app.models.course import Course  # noqa
from app.models.module import Module  # noqa
from app.models.lab import Lab  # noqa
from app.models.progress import UserLabProgress  # noqa
from app.models.lab_session import LabSession  # noqa
