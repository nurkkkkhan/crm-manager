import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from billing import ensure_invoice
from database import Base, SessionLocal, engine
from models import Deal
from routers import (
    activities_router,
    auth_router,
    clients_router,
    dashboard_router,
    deals_router,
    invoices_router,
    notifications_router,
    projects_router,
    search_router,
    staff_router,
    tasks_router,
)
from seed import ensure_admin

app = FastAPI(title="Engineer Group CRM")

# Comma-separated list of allowed origins. Only needed when the frontend is
# served from a different origin than the API; behind the bundled nginx proxy
# everything is same-origin and CORS is not exercised.
_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _origins.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _ensure_created_by():
    """Add the created_by column to pre-existing deals/projects tables (SQLite)."""
    inspector = inspect(engine)
    for table in ("deals", "projects"):
        columns = {c["name"] for c in inspector.get_columns(table)}
        if "created_by" not in columns:
            with engine.begin() as conn:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN created_by INTEGER"))


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    _ensure_created_by()
    db = SessionLocal()
    try:
        ensure_admin(db)
        # Backfill invoices for any pre-existing won deals.
        for deal in db.query(Deal).filter(Deal.stage == "won").all():
            ensure_invoice(db, deal)
        db.commit()
    finally:
        db.close()


app.include_router(auth_router.router)
app.include_router(staff_router.router)
app.include_router(clients_router.router)
app.include_router(deals_router.router)
app.include_router(projects_router.router)
app.include_router(invoices_router.router)
app.include_router(tasks_router.router)
app.include_router(activities_router.router)
app.include_router(notifications_router.router)
app.include_router(dashboard_router.router)
app.include_router(search_router.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Engineer Group CRM"}
