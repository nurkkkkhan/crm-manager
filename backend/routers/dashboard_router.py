from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import Deal, Invoice, Project, Task, User
from visibility import visible_deals, visible_invoices, visible_projects

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

OPEN_STAGES = ["discovery", "qualified", "proposal", "negotiation"]


def _team(deal_or_project):
    return [{"name": e.name, "avatar": e.avatar} for e in deal_or_project.team]


def _pct_change(curr, prev):
    """Percent change vs the previous period, or None when not comparable."""
    if not prev:
        return None
    return round((curr - prev) / prev * 100, 1)


def _deltas(deals, projects, now):
    """Period-over-period KPI trends.

    Quarter = trailing 90 days vs the 90 days before that; month = trailing 30
    days. Returns None for a metric when there is no prior data to compare
    against, so the UI can hide a meaningless "0%".
    """
    # Model timestamps are naive UTC; match that so Python comparisons work.
    now = now.replace(tzinfo=None)
    quarter = timedelta(days=90)
    q1, q2 = now - quarter, now - 2 * quarter

    def naive(dt):
        return dt.replace(tzinfo=None) if dt and dt.tzinfo else dt

    # Open pipeline value reconstructed at a point in time: a deal counts if it
    # existed and had not yet closed by then.
    def pipeline_at(t):
        return sum(
            d.amount or 0
            for d in deals
            if d.created_at and naive(d.created_at) <= t
            and (not d.closed_at or naive(d.closed_at) > t)
        )

    def closed_between(stage, lo, hi):
        return [
            d for d in deals
            if d.stage == stage and d.closed_at and lo <= naive(d.closed_at) < hi
        ]

    def win_rate(lo, hi):
        won, lost = closed_between("won", lo, hi), closed_between("lost", lo, hi)
        total = len(won) + len(lost)
        return len(won) / total * 100 if total else None

    def avg_won(lo, hi):
        amts = [d.amount or 0 for d in closed_between("won", lo, hi)]
        return sum(amts) / len(amts) if amts else None

    wr_now, wr_prev = win_rate(q1, now), win_rate(q2, q1)
    win_pts = round(wr_now - wr_prev, 1) if wr_now is not None and wr_prev is not None else None

    new_projects = sum(
        1 for p in projects
        if p.created_at and naive(p.created_at) >= now - timedelta(days=30)
    )

    return {
        "pipeline_value": _pct_change(pipeline_at(now), pipeline_at(q1)),
        "active_projects": new_projects,
        "win_rate": win_pts,
        "avg_deal_size": _pct_change(avg_won(q1, now), avg_won(q2, q1)),
    }


@router.get("/counts")
def counts(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Lightweight nav badge counts for the sidebar."""
    open_deals = (
        visible_deals(db.query(Deal), current_user)
        .filter(Deal.stage.in_(OPEN_STAGES))
        .count()
    )
    projects = visible_projects(db.query(Project), current_user).count()
    invoices = (
        visible_invoices(db.query(Invoice), current_user)
        .filter(Invoice.status == "pending")
        .count()
    )
    return {"pipeline": open_deals, "projects": projects, "invoices": invoices}


@router.get("")
def dashboard(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)

    deals = visible_deals(db.query(Deal), current_user).all()
    open_deals = [d for d in deals if d.stage in OPEN_STAGES]
    won = [d for d in deals if d.stage == "won"]
    lost = [d for d in deals if d.stage == "lost"]

    pipeline_value = sum(d.amount or 0 for d in open_deals)
    win_rate = round(len(won) / (len(won) + len(lost)) * 100) if (won or lost) else 0
    avg_deal_size = round(sum(d.amount or 0 for d in won) / len(won)) if won else 0

    projects = visible_projects(db.query(Project), current_user).all()
    active_projects = len(projects)

    deltas = _deltas(deals, projects, now)

    active_pipeline = [
        {
            "id": d.id,
            "title": d.title,
            "client_name": d.client.name if d.client else None,
            "rfq": d.rfq,
            "stage": d.stage,
            "amount": d.amount,
            "progress": d.progress,
            "health": d.health,
            "team": _team(d),
        }
        for d in sorted(open_deals, key=lambda d: d.amount or 0, reverse=True)[:6]
    ]

    upcoming = [
        {
            "id": t.id,
            "title": t.title,
            "subtitle": t.client.name if t.client else None,
            "due_date": t.due_date,
        }
        for t in (
            db.query(Task)
            .filter(Task.status == "pending", Task.due_date >= now)
            .order_by(Task.due_date.asc())
            .limit(4)
            .all()
        )
    ]

    return {
        "kpis": {
            "pipeline_value": pipeline_value,
            "active_projects": active_projects,
            "win_rate": win_rate,
            "avg_deal_size": avg_deal_size,
        },
        "deltas": deltas,
        "open_count": len(open_deals),
        "active_pipeline": active_pipeline,
        "upcoming": upcoming,
    }
