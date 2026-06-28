import json
from typing import Optional

from sqlalchemy.orm import Session

from models import Notification


def notify(db: Session, user_id: int, key: str, params: Optional[dict] = None) -> None:
    """Insert a notification for a user. `key` is an i18n key, `params` its
    substitution values (rendered by the frontend). Caller commits."""
    if not user_id:
        return
    db.add(Notification(
        user_id=user_id,
        message=key,
        params=json.dumps(params) if params else None,
    ))
