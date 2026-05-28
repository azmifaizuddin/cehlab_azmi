from fastapi import APIRouter
from app.api.v1 import auth, courses, labs, docker_labs

router = APIRouter(prefix="/api/v1")
router.include_router(auth.router)
router.include_router(courses.router)
router.include_router(labs.router)
router.include_router(docker_labs.router)
