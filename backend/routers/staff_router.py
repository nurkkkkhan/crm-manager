from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import get_current_user, hash_password, require_admin
from database import get_db
from models import User
from schemas import StaffCreate, StaffOut, StaffUpdate

router = APIRouter(prefix="/staff", tags=["staff"])


def _attach(member: User) -> User:
    member.project_count = len(member.projects)
    return member


@router.get("", response_model=list[StaffOut])
def list_staff(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return [_attach(m) for m in db.query(User).order_by(User.id).all()]


@router.post("", response_model=StaffOut, status_code=201,
             dependencies=[Depends(require_admin)])
def create_staff(payload: StaffCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    data = payload.model_dump()
    member = User(password_hash=hash_password(data.pop("password")), **data)
    db.add(member)
    db.commit()
    db.refresh(member)
    return _attach(member)


@router.put("/{staff_id}", response_model=StaffOut,
            dependencies=[Depends(require_admin)])
def update_staff(staff_id: int, payload: StaffUpdate, db: Session = Depends(get_db)):
    member = db.query(User).filter(User.id == staff_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Staff member not found")
    data = payload.model_dump(exclude_unset=True)
    if data.get("password"):
        member.password_hash = hash_password(data.pop("password"))
    else:
        data.pop("password", None)
    if "email" in data and data["email"] != member.email:
        if db.query(User).filter(User.email == data["email"]).first():
            raise HTTPException(status_code=400, detail="Email already registered")
    for key, value in data.items():
        setattr(member, key, value)
    db.commit()
    db.refresh(member)
    return _attach(member)


@router.delete("/{staff_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_staff(
    staff_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if staff_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")
    member = db.query(User).filter(User.id == staff_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Staff member not found")
    db.delete(member)
    db.commit()
