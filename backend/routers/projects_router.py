from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from activity import log_activity
from auth import get_current_user
from database import get_db
from models import Project, User
from schemas import ProjectCreate, ProjectOut, ProjectUpdate
from visibility import assert_can_delete, visible_projects

router = APIRouter(prefix="/projects", tags=["projects"])


def _attach(project: Project) -> Project:
    project.client_name = project.client.name if project.client else None
    return project


def _set_team(db: Session, project: Project, team_ids: list[int]) -> None:
    project.team = (
        db.query(User).filter(User.id.in_(team_ids)).all() if team_ids else []
    )


@router.get("", response_model=list[ProjectOut])
def list_projects(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    query = visible_projects(db.query(Project), current_user)
    return [_attach(p) for p in query.all()]


@router.post("", response_model=ProjectOut, status_code=201)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = payload.model_dump()
    team_ids = data.pop("team_ids", [])
    # Keep the creating manager on the team so the project stays visible to them.
    if current_user.role != "admin" and current_user.id not in team_ids:
        team_ids = [*team_ids, current_user.id]
    project = Project(**data, created_by=current_user.id)
    _set_team(db, project, team_ids)
    db.add(project)
    log_activity(db, "act.projectCreated", {"name": project.name}, "site")
    db.commit()
    db.refresh(project)
    return _attach(project)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = visible_projects(
        db.query(Project).filter(Project.id == project_id), current_user
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return _attach(project)


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = visible_projects(
        db.query(Project).filter(Project.id == project_id), current_user
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    data = payload.model_dump(exclude_unset=True)
    if "team_ids" in data:
        _set_team(db, project, data.pop("team_ids") or [])
    for key, value in data.items():
        setattr(project, key, value)
    db.commit()
    db.refresh(project)
    return _attach(project)


@router.delete("/{project_id}", status_code=204)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    assert_can_delete(project, current_user)
    db.delete(project)
    db.commit()
