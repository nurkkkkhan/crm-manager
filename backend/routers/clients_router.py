from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import get_current_user, require_admin
from database import get_db
from models import Client, User
from schemas import ClientCreate, ClientOut, ClientUpdate

router = APIRouter(prefix="/clients", tags=["clients"])


def _visible(query, user: User):
    """Managers see only their own clients; admins see all."""
    if user.role != "admin":
        return query.filter(Client.assigned_to == user.id)
    return query


def _attach(client: Client) -> Client:
    """Add derived totals read by ClientOut."""
    client.deal_count = len(client.deals)
    client.total_value = sum(d.amount or 0 for d in client.deals)
    return client


@router.get("", response_model=list[ClientOut])
def list_clients(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return [_attach(c) for c in _visible(db.query(Client), current_user).all()]


@router.post("", response_model=ClientOut, status_code=201)
def create_client(
    payload: ClientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = payload.model_dump()
    if not data.get("assigned_to"):
        data["assigned_to"] = current_user.id
    client = Client(**data)
    db.add(client)
    db.commit()
    db.refresh(client)
    return _attach(client)


@router.get("/{client_id}", response_model=ClientOut)
def get_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = _visible(db.query(Client).filter(Client.id == client_id), current_user).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return _attach(client)


@router.put("/{client_id}", response_model=ClientOut)
def update_client(
    client_id: int,
    payload: ClientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = _visible(db.query(Client).filter(Client.id == client_id), current_user).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(client, key, value)
    db.commit()
    db.refresh(client)
    return _attach(client)


@router.delete("/{client_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_client(client_id: int, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    db.delete(client)
    db.commit()
