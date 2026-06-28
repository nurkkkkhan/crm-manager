import json
from typing import Optional

from sqlalchemy.orm import Session

from models import Activity


def log_activity(
    db: Session, key: str, params: Optional[dict] = None, kind: str = "note"
) -> None:
    """Append an item to the org activity feed. `key` is an i18n key, `params`
    its substitution values (rendered by the frontend). Caller commits."""
    db.add(Activity(
        message=key,
        params=json.dumps(params) if params else None,
        kind=kind,
    ))
