from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import Client, Deal, Project, User
from visibility import visible_deals, visible_projects

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
def search(
    q: str = "",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Global search across clients, deals (incl. RFQ) and projects.
    Deals/projects respect the caller's visibility."""
    q = q.strip()
    if len(q) < 2:
        return {"clients": [], "deals": [], "projects": []}
    like = f"%{q}%"

    clients = db.query(Client).filter(Client.name.ilike(like)).limit(5).all()
    deals = (
        visible_deals(db.query(Deal), current_user)
        .filter(or_(Deal.title.ilike(like), Deal.rfq.ilike(like)))
        .limit(5)
        .all()
    )
    projects = (
        visible_projects(db.query(Project), current_user)
        .filter(Project.name.ilike(like))
        .limit(5)
        .all()
    )

    return {
        "clients": [{"id": c.id, "name": c.name, "city": c.city} for c in clients],
        "deals": [
            {
                "id": d.id,
                "title": d.title,
                "rfq": d.rfq,
                "client_name": d.client.name if d.client else None,
            }
            for d in deals
        ],
        "projects": [
            {
                "id": p.id,
                "name": p.name,
                "client_name": p.client.name if p.client else None,
            }
            for p in projects
        ],
    }
