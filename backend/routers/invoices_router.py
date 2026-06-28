from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import Invoice, User
from schemas import InvoiceOut, InvoiceUpdate
from visibility import visible_invoices

router = APIRouter(prefix="/invoices", tags=["invoices"])

STATUSES = {"pending", "paid"}


def _attach(invoice: Invoice) -> Invoice:
    invoice.client_name = invoice.client.name if invoice.client else None
    return invoice


@router.get("", response_model=list[InvoiceOut])
def list_invoices(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    query = visible_invoices(db.query(Invoice), current_user).order_by(
        Invoice.created_at.desc()
    )
    return [_attach(i) for i in query.all()]


@router.put("/{invoice_id}", response_model=InvoiceOut)
def update_invoice(
    invoice_id: int,
    payload: InvoiceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.status not in STATUSES:
        raise HTTPException(status_code=422, detail="Invalid status")
    invoice = visible_invoices(
        db.query(Invoice).filter(Invoice.id == invoice_id), current_user
    ).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    invoice.status = payload.status
    db.commit()
    db.refresh(invoice)
    return _attach(invoice)
