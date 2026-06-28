from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from activity import log_activity
from auth import get_current_user
from billing import ensure_invoice
from database import get_db
from models import Deal, User
from notify import notify
from schemas import DealCreate, DealOut, DealUpdate
from visibility import assert_can_delete
from visibility import visible_deals as _visible

router = APIRouter(prefix="/deals", tags=["deals"])

CLOSED_STAGES = {"won", "lost"}


def _attach(deal: Deal) -> Deal:
    deal.client_name = deal.client.name if deal.client else None
    return deal


def _set_team(db: Session, deal: Deal, team_ids: list[int]) -> None:
    deal.team = db.query(User).filter(User.id.in_(team_ids)).all() if team_ids else []


@router.get("", response_model=list[DealOut])
def list_deals(
    stage: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = _visible(db.query(Deal), current_user)
    if stage:
        query = query.filter(Deal.stage == stage)
    return [_attach(d) for d in query.all()]


@router.post("", response_model=DealOut, status_code=201)
def create_deal(
    payload: DealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = payload.model_dump()
    team_ids = data.pop("team_ids", [])
    if not data.get("assigned_to"):
        data["assigned_to"] = current_user.id
    deal = Deal(**data, created_by=current_user.id)
    if deal.stage in CLOSED_STAGES:
        deal.closed_at = datetime.now(timezone.utc)
    _set_team(db, deal, team_ids)
    db.add(deal)
    db.flush()  # load deal.client and assign deal.id for the feed/invoice
    log_activity(db, "act.rfqReceived", {"client": deal.client.name if deal.client else ""}, "rfq")
    ensure_invoice(db, deal)
    db.commit()
    db.refresh(deal)
    return _attach(deal)


@router.get("/{deal_id}", response_model=DealOut)
def get_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = _visible(db.query(Deal).filter(Deal.id == deal_id), current_user).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")
    return _attach(deal)


@router.put("/{deal_id}", response_model=DealOut)
def update_deal(
    deal_id: int,
    payload: DealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = _visible(db.query(Deal).filter(Deal.id == deal_id), current_user).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")

    old_stage = deal.stage
    data = payload.model_dump(exclude_unset=True)
    if "team_ids" in data:
        _set_team(db, deal, data.pop("team_ids") or [])
    for key, value in data.items():
        setattr(deal, key, value)

    if deal.stage != old_stage:
        deal.closed_at = (
            datetime.now(timezone.utc) if deal.stage in CLOSED_STAGES else None
        )
        if deal.stage == "won":
            ensure_invoice(db, deal)
            log_activity(
                db,
                "act.signed",
                {"client": deal.client.name if deal.client else "", "deal": deal.title},
                "won",
            )
        else:
            log_activity(
                db,
                "act.dealMoved",
                {"who": current_user.name, "deal": deal.title, "stage": deal.stage},
                "move",
            )
        if deal.assigned_to:
            notify(
                db,
                deal.assigned_to,
                "notif.dealMoved",
                {"title": deal.title, "from": old_stage, "to": deal.stage},
            )

    db.commit()
    db.refresh(deal)
    return _attach(deal)


@router.delete("/{deal_id}", status_code=204)
def delete_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")
    assert_can_delete(deal, current_user)
    db.delete(deal)
    db.commit()
