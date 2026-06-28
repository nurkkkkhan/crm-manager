from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Table,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


# ---------- Association tables (project / deal teams) ----------
project_staff = Table(
    "project_staff",
    Base.metadata,
    Column("project_id", ForeignKey("projects.id"), primary_key=True),
    Column("staff_id", ForeignKey("users.id"), primary_key=True),
)

deal_staff = Table(
    "deal_staff",
    Base.metadata,
    Column("deal_id", ForeignKey("deals.id"), primary_key=True),
    Column("staff_id", ForeignKey("users.id"), primary_key=True),
)


class User(Base):
    """A staff member. Also the login account — staff and users are one entity.

    Holds both auth fields (email, password, role) and staff attributes
    (title, utilization, avatar). Assignable to deals/projects via the team
    association tables and as the owner via `assigned_to` foreign keys.
    """

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="manager")  # 'admin' | 'manager'
    title = Column(String, default="")  # 'Electrical Lead', 'Structural Eng', …
    utilization = Column(Integer, default=0)  # 0–100 %
    avatar = Column(String, default="green")  # palette key: 'green' | 'navy'
    created_at = Column(DateTime, server_default=func.now())

    projects = relationship("Project", secondary=project_staff, back_populates="team")
    deals = relationship("Deal", secondary=deal_staff, back_populates="team")


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)  # account name, e.g. "Vattenfall AB"
    industry = Column(String)  # 'Energy', 'Construction', …
    city = Column(String)  # 'Stockholm', 'Oslo', …
    email = Column(String)
    phone = Column(String)
    status = Column(String, nullable=False, default="active")  # 'active' | 'inactive'
    assigned_to = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    assignee = relationship("User")
    deals = relationship("Deal", back_populates="client", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="client")
    tasks = relationship("Task", back_populates="client")


class Deal(Base):
    """A pipeline opportunity (RFQ → award)."""

    __tablename__ = "deals"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    rfq = Column(String)  # 'RFQ-2041'
    # discovery | qualified | proposal | negotiation | won | lost
    stage = Column(String, nullable=False, default="discovery")
    amount = Column(Float, default=0)
    progress = Column(Integer, default=0)  # 0–100 %
    health = Column(String, default="on_track")  # on_track | at_risk | complete
    assigned_to = Column(Integer, ForeignKey("users.id"))
    created_by = Column(Integer, ForeignKey("users.id"))  # deleter check: creator or admin
    closed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    client = relationship("Client", back_populates="deals")
    assignee = relationship("User", foreign_keys=[assigned_to])
    team = relationship("User", secondary=deal_staff, back_populates="deals")
    tasks = relationship("Task", back_populates="deal")


class Project(Base):
    """A won deal in delivery."""

    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    phase = Column(String)  # 'Detailed Design', 'Construction', …
    status = Column(String, nullable=False, default="on_track")  # on_track|at_risk|closing
    progress = Column(Integer, default=0)  # 0–100 %
    value = Column(Float, default=0)
    due_date = Column(DateTime, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"))  # deleter check: creator or admin
    created_at = Column(DateTime, server_default=func.now())

    client = relationship("Client", back_populates="projects")
    team = relationship(
        "User", secondary=project_staff, back_populates="projects"
    )


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=True)
    deal_id = Column(Integer, ForeignKey("deals.id"), nullable=True)
    assigned_to = Column(Integer, ForeignKey("users.id"))
    due_date = Column(DateTime, nullable=True)
    status = Column(String, nullable=False, default="pending")  # 'pending' | 'done'
    created_at = Column(DateTime, server_default=func.now())

    client = relationship("Client", back_populates="tasks")
    deal = relationship("Deal", back_populates="tasks")
    assignee = relationship("User")


class Invoice(Base):
    """A bill raised against a won deal. Status is persisted and toggleable."""

    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(String, unique=True, nullable=False)  # 'INV-2401'
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    deal_id = Column(Integer, ForeignKey("deals.id"), nullable=True)
    amount = Column(Float, default=0)
    status = Column(String, nullable=False, default="pending")  # pending | paid
    created_at = Column(DateTime, server_default=func.now())

    client = relationship("Client")
    deal = relationship("Deal")


class Activity(Base):
    """An item in the dashboard activity feed.

    `message` holds an i18n key (e.g. 'act.dealMoved') and `params` a JSON blob
    of substitution values, so the frontend can render it in either language.
    """

    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    message = Column(String, nullable=False)
    params = Column(String)  # JSON string of i18n substitution values
    kind = Column(String, default="note")  # move | rfq | proposal | won | site | note
    created_at = Column(DateTime, server_default=func.now())


class Notification(Base):
    """`message` is an i18n key and `params` a JSON blob (see Activity)."""

    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    message = Column(String, nullable=False)
    params = Column(String)  # JSON string of i18n substitution values
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
