from sqlalchemy.orm import Session

from models import Deal, Invoice


def ensure_invoice(db: Session, deal: Deal) -> None:
    """Create a pending invoice for a won deal if it doesn't already have one.
    Idempotent. Caller commits."""
    if deal.stage != "won":
        return
    if db.query(Invoice).filter(Invoice.deal_id == deal.id).first():
        return
    db.add(Invoice(
        number=f"INV-{2400 + deal.id}",
        client_id=deal.client_id,
        deal_id=deal.id,
        amount=deal.amount or 0,
        status="pending",
    ))
