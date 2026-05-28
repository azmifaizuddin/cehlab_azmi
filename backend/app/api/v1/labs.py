from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.lab import Lab
from app.models.progress import UserLabProgress, LabStatus
from app.schemas.course import LabDetail, ProgressRequest, ProgressResponse

router = APIRouter(tags=["labs"])


def _get_lab_status(db: Session, user_id, lab_id) -> str:
    progress = db.query(UserLabProgress).filter(
        UserLabProgress.user_id == user_id,
        UserLabProgress.lab_id == lab_id,
    ).first()
    if not progress:
        return "not_started"
    return progress.status.value


@router.get("/labs/{lab_id}", response_model=LabDetail)
def get_lab(
    lab_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lab = db.query(Lab).filter(Lab.id == lab_id, Lab.is_published == True).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    module = lab.module
    course = module.course

    return LabDetail(
        id=lab.id,
        title=lab.title,
        slug=lab.slug,
        objective=lab.objective,
        instructions=lab.instructions,
        hints=lab.hints or [],
        order=lab.order,
        status=_get_lab_status(db, current_user.id, lab.id),
        has_target=lab.target_docker_image is not None,
        module_title=module.title,
        module_slug=module.slug,
        course_title=course.title,
        course_slug=course.slug,
    )


@router.post("/labs/{lab_id}/progress", response_model=ProgressResponse)
def update_progress(
    lab_id: UUID,
    data: ProgressRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lab = db.query(Lab).filter(Lab.id == lab_id).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    try:
        new_status = LabStatus(data.status)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status")

    progress = db.query(UserLabProgress).filter(
        UserLabProgress.user_id == current_user.id,
        UserLabProgress.lab_id == lab_id,
    ).first()

    if not progress:
        progress = UserLabProgress(
            user_id=current_user.id,
            lab_id=lab_id,
            status=new_status,
        )
        db.add(progress)
    else:
        progress.status = new_status

    if new_status == LabStatus.in_progress and not progress.started_at:
        progress.started_at = datetime.utcnow()
    if new_status == LabStatus.completed:
        progress.completed_at = datetime.utcnow()
        if not progress.started_at:
            progress.started_at = datetime.utcnow()

    db.commit()
    db.refresh(progress)

    return ProgressResponse(
        lab_id=lab_id,
        status=progress.status.value,
        started_at=progress.started_at,
        completed_at=progress.completed_at,
    )
