"""Row-level visibility: managers see only what they're assigned to; admins see all."""

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Query

from models import Deal, Invoice, Project, User


def assert_can_delete(obj, user: User) -> None:
    """Only the creator of a deal/project, or an admin, may delete it."""
    if user.role != "admin" and obj.created_by != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator or an admin can delete this",
        )


def visible_deals(query: Query, user: User) -> Query:
    """Managers see deals they own or are on the team of; admins see everything."""
    if user.role == "admin":
        return query
    return query.filter(
        or_(Deal.assigned_to == user.id, Deal.team.any(User.id == user.id))
    )


def visible_projects(query: Query, user: User) -> Query:
    """Managers see projects they're on the team of; admins see everything."""
    if user.role == "admin":
        return query
    return query.filter(Project.team.any(User.id == user.id))


def visible_invoices(query: Query, user: User) -> Query:
    """Managers see invoices for deals they own or are on the team of; admins see all."""
    if user.role == "admin":
        return query
    return query.filter(
        Invoice.deal.has(
            or_(Deal.assigned_to == user.id, Deal.team.any(User.id == user.id))
        )
    )
