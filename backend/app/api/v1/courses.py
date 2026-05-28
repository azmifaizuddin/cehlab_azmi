from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.course import Course
from app.models.module import Module
from app.models.lab import Lab
from app.models.progress import UserLabProgress, LabStatus
from app.schemas.course import CourseCard, CourseDetail, ModuleCard, ModuleDetail, LabCard

router = APIRouter(prefix="/courses", tags=["courses"])


def _get_lab_status(db: Session, user_id, lab_id) -> str:
    progress = db.query(UserLabProgress).filter(
        UserLabProgress.user_id == user_id,
        UserLabProgress.lab_id == lab_id,
    ).first()
    if not progress:
        return "not_started"
    return progress.status.value


def _count_completed(db: Session, user_id, labs) -> int:
    count = 0
    for lab in labs:
        progress = db.query(UserLabProgress).filter(
            UserLabProgress.user_id == user_id,
            UserLabProgress.lab_id == lab.id,
            UserLabProgress.status == LabStatus.completed,
        ).first()
        if progress:
            count += 1
    return count


@router.get("", response_model=list[CourseCard])
def list_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    courses = db.query(Course).filter(Course.is_published == True).all()
    result = []
    for course in courses:
        modules = [m for m in course.modules if m.is_published]
        all_labs = [lab for m in modules for lab in m.labs if lab.is_published]
        result.append(CourseCard(
            id=course.id,
            title=course.title,
            slug=course.slug,
            description=course.description,
            module_count=len(modules),
            total_labs=len(all_labs),
            completed_labs=_count_completed(db, current_user.id, all_labs),
        ))
    return result


@router.get("/{course_slug}", response_model=CourseDetail)
def get_course(
    course_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(
        Course.slug == course_slug,
        Course.is_published == True,
    ).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    modules = [m for m in course.modules if m.is_published]
    all_labs = [lab for m in modules for lab in m.labs if lab.is_published]
    module_cards = []
    for module in modules:
        labs = [l for l in module.labs if l.is_published]
        module_cards.append(ModuleCard(
            id=module.id,
            title=module.title,
            slug=module.slug,
            description=module.description,
            order=module.order,
            total_labs=len(labs),
            completed_labs=_count_completed(db, current_user.id, labs),
        ))

    return CourseDetail(
        id=course.id,
        title=course.title,
        slug=course.slug,
        description=course.description,
        modules=module_cards,
        total_labs=len(all_labs),
        completed_labs=_count_completed(db, current_user.id, all_labs),
    )


@router.get("/{course_slug}/modules/{module_slug}", response_model=ModuleDetail)
def get_module(
    course_slug: str,
    module_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(
        Course.slug == course_slug,
        Course.is_published == True,
    ).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    module = db.query(Module).filter(
        Module.course_id == course.id,
        Module.slug == module_slug,
        Module.is_published == True,
    ).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    labs = [l for l in module.labs if l.is_published]
    lab_cards = [
        LabCard(
            id=lab.id,
            title=lab.title,
            slug=lab.slug,
            objective=lab.objective,
            order=lab.order,
            status=_get_lab_status(db, current_user.id, lab.id),
            has_target=lab.target_docker_image is not None,
        )
        for lab in labs
    ]

    return ModuleDetail(
        id=module.id,
        title=module.title,
        slug=module.slug,
        description=module.description,
        order=module.order,
        course_title=course.title,
        course_slug=course.slug,
        labs=lab_cards,
        total_labs=len(labs),
        completed_labs=_count_completed(db, current_user.id, labs),
    )
