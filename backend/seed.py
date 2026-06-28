import os

from sqlalchemy.orm import Session

from auth import hash_password
from models import User


def ensure_admin(db: Session) -> None:
    """Create the initial admin account on an empty database.

    Credentials come from the ADMIN_EMAIL / ADMIN_PASSWORD environment
    variables. Does nothing once any user exists, so it is safe to run on
    every startup.
    """
    if db.query(User).first():
        return

    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")
    if not email or not password:
        raise RuntimeError(
            "No users exist and ADMIN_EMAIL / ADMIN_PASSWORD are not set. "
            "Set them to create the initial admin account."
        )

    db.add(User(
        name=os.getenv("ADMIN_NAME", "Administrator"),
        email=email,
        password_hash=hash_password(password),
        role="admin",
        title="Administrator",
        avatar="navy",
    ))
    db.commit()
