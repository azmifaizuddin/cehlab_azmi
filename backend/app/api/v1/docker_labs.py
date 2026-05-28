from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.session import get_db
from app.core.deps import get_current_user
from app.core.docker_manager import start_container, stop_container, get_container_status
from app.models.user import User
from app.models.lab import Lab
from app.models.lab_session import LabSession, SessionStatus
from app.schemas.session import SessionResponse

router = APIRouter(prefix="/labs", tags=["docker-labs"])


def _container_name(user_id, lab_id) -> str:
    return f"cyberkaze_{str(user_id)[:8]}_{str(lab_id)[:8]}"


@router.post("/{lab_id}/container/start", response_model=SessionResponse)
def start_lab_container(
    lab_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lab = db.query(Lab).filter(Lab.id == lab_id).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")
    if not lab.target_docker_image:
        raise HTTPException(status_code=400, detail="Lab has no Docker target")

    # Stop existing running session for this user+lab
    existing = db.query(LabSession).filter(
        LabSession.user_id == current_user.id,
        LabSession.lab_id == lab_id,
        LabSession.status == SessionStatus.running,
    ).first()
    if existing:
        try:
            stop_container(existing.container_id)
        except Exception:
            pass
        existing.status = SessionStatus.stopped
        existing.stopped_at = datetime.utcnow()
        db.commit()

    # Create new session record
    session = LabSession(
        user_id=current_user.id,
        lab_id=lab_id,
        status=SessionStatus.starting,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    # Start Docker container
    container_name = _container_name(current_user.id, lab_id)
    try:
        result = start_container(lab.target_docker_image, container_name)
        session.container_id = result["container_id"]
        session.container_name = container_name
        session.host_port = result["host_port"]
        session.target_url = result["target_url"]
        session.status = SessionStatus.running
    except Exception as e:
        session.status = SessionStatus.error
        session.error_message = str(e)

    db.commit()
    db.refresh(session)
    return session


@router.post("/{lab_id}/container/stop", response_model=SessionResponse)
def stop_lab_container(
    lab_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = db.query(LabSession).filter(
        LabSession.user_id == current_user.id,
        LabSession.lab_id == lab_id,
        LabSession.status == SessionStatus.running,
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="No running session found")

    try:
        stop_container(session.container_id)
    except Exception:
        pass

    session.status = SessionStatus.stopped
    session.stopped_at = datetime.utcnow()
    db.commit()
    db.refresh(session)
    return session


@router.get("/{lab_id}/container/status", response_model=SessionResponse)
def get_session_status(
    lab_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = db.query(LabSession).filter(
        LabSession.user_id == current_user.id,
        LabSession.lab_id == lab_id,
    ).order_by(LabSession.created_at.desc()).first()

    if not session:
        raise HTTPException(status_code=404, detail="No session found")

    # Sync with actual Docker container status
    if session.status == SessionStatus.running and session.container_id:
        docker_status = get_container_status(session.container_id)
        if docker_status not in ("running",):
            session.status = SessionStatus.stopped
            session.stopped_at = datetime.utcnow()
            db.commit()
            db.refresh(session)

    return session
