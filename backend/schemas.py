from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr


# ---------- Auth ----------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------- Users ----------
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str = "manager"


class UserOut(UserBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: Optional[datetime] = None


# ---------- Staff ----------
class StaffMini(BaseModel):
    """Compact form used inside team avatar stacks."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    avatar: str = "green"


class StaffBase(BaseModel):
    name: str
    email: EmailStr
    role: str = "manager"
    title: str = ""
    utilization: int = 0
    avatar: str = "green"


class StaffCreate(StaffBase):
    password: str


class StaffUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    password: Optional[str] = None
    title: Optional[str] = None
    utilization: Optional[int] = None
    avatar: Optional[str] = None


class StaffOut(StaffBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    project_count: int = 0
    created_at: Optional[datetime] = None


# ---------- Clients ----------
class ClientBase(BaseModel):
    name: str
    industry: Optional[str] = None
    city: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: str = "active"
    assigned_to: Optional[int] = None


class ClientCreate(ClientBase):
    pass


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    city: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[str] = None
    assigned_to: Optional[int] = None


class ClientOut(ClientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    total_value: float = 0
    deal_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


# ---------- Deals (pipeline) ----------
class DealBase(BaseModel):
    title: str
    client_id: int
    rfq: Optional[str] = None
    stage: str = "discovery"
    amount: float = 0
    progress: int = 0
    health: str = "on_track"
    assigned_to: Optional[int] = None


class DealCreate(DealBase):
    team_ids: list[int] = []


class DealUpdate(BaseModel):
    title: Optional[str] = None
    client_id: Optional[int] = None
    rfq: Optional[str] = None
    stage: Optional[str] = None
    amount: Optional[float] = None
    progress: Optional[int] = None
    health: Optional[str] = None
    assigned_to: Optional[int] = None
    team_ids: Optional[list[int]] = None


class DealOut(DealBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    client_name: Optional[str] = None
    created_by: Optional[int] = None
    team: list[StaffMini] = []
    closed_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


# ---------- Projects ----------
class ProjectBase(BaseModel):
    name: str
    client_id: int
    phase: Optional[str] = None
    status: str = "on_track"
    progress: int = 0
    value: float = 0
    due_date: Optional[datetime] = None


class ProjectCreate(ProjectBase):
    team_ids: list[int] = []


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    client_id: Optional[int] = None
    phase: Optional[str] = None
    status: Optional[str] = None
    progress: Optional[int] = None
    value: Optional[float] = None
    due_date: Optional[datetime] = None
    team_ids: Optional[list[int]] = None


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    client_name: Optional[str] = None
    created_by: Optional[int] = None
    team: list[StaffMini] = []
    created_at: Optional[datetime] = None


# ---------- Invoices ----------
class InvoiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    number: str
    client_id: int
    client_name: Optional[str] = None
    deal_id: Optional[int] = None
    amount: float = 0
    status: str
    created_at: Optional[datetime] = None


class InvoiceUpdate(BaseModel):
    status: str  # 'pending' | 'paid'


# ---------- Tasks ----------
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    client_id: Optional[int] = None
    deal_id: Optional[int] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    status: str = "pending"


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    client_id: Optional[int] = None
    deal_id: Optional[int] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    status: Optional[str] = None


class TaskOut(TaskBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: Optional[datetime] = None


# ---------- Activities ----------
class ActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    message: str
    params: Optional[str] = None
    kind: str
    created_at: Optional[datetime] = None


# ---------- Notifications ----------
class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    message: str
    params: Optional[str] = None
    is_read: bool
    created_at: Optional[datetime] = None
