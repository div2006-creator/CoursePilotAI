"""Authentication domain service layer."""
from __future__ import annotations

import logging
import uuid

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.auth import RegisterRequest, normalize_email_value

logger = logging.getLogger(__name__)


class AuthServiceError(Exception):
    """Base application error for authentication operations."""


class EmailAlreadyRegisteredError(AuthServiceError):
    """Raised when attempting to register with an email that already exists."""


class InvalidCredentialsError(AuthServiceError):
    """Raised when login credentials do not match any account."""


class AuthServiceDatabaseError(AuthServiceError):
    """Raised when an unexpected database failure occurs during auth operations."""


def get_user_by_email(db: Session, email: str) -> User | None:
    """Retrieve a user by normalized lowercase email address."""
    normalized = normalize_email_value(email)
    stmt = select(User).where(User.email == normalized)
    return db.scalar(stmt)


def get_user_by_id(db: Session, user_id: uuid.UUID) -> User | None:
    """Retrieve a user by UUID primary key."""
    stmt = select(User).where(User.id == user_id)
    return db.scalar(stmt)


def register_user(db: Session, payload: RegisterRequest) -> User:
    """Create a new learner account with normalized email and bcrypt password hash."""
    normalized_email = normalize_email_value(str(payload.email))

    existing_user = get_user_by_email(db, normalized_email)
    if existing_user is not None:
        raise EmailAlreadyRegisteredError(
            "An account with this email address already exists"
        )

    user = User(
        name=payload.name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError as exc:
        db.rollback()
        logger.warning(
            "Duplicate registration race condition for email %s: %s",
            normalized_email,
            exc,
        )
        raise EmailAlreadyRegisteredError(
            "An account with this email address already exists"
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Database error while registering user: %s", exc)
        raise AuthServiceDatabaseError("Failed to create user account") from exc


def authenticate_user(db: Session, email: str, password: str) -> User:
    """Validate email and password credentials and return the matching User."""
    normalized_email = normalize_email_value(email)
    user = get_user_by_email(db, normalized_email)

    # Always return the same generic error for unknown email or wrong password
    if user is None or not verify_password(password, user.password_hash):
        raise InvalidCredentialsError("Invalid email or password")

    return user


def update_user_profile(
    db: Session,
    user: User,
    name: str | None = None,
    email: str | None = None,
) -> User:
    """Update the authenticated user's display name and/or email address."""
    if email is not None:
        normalized_email = normalize_email_value(email)
        if normalized_email != user.email:
            existing = get_user_by_email(db, normalized_email)
            if existing is not None and existing.id != user.id:
                raise EmailAlreadyRegisteredError(
                    "An account with this email address already exists"
                )
            user.email = normalized_email

    if name is not None:
        user.name = name.strip()

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError as exc:
        db.rollback()
        raise EmailAlreadyRegisteredError(
            "An account with this email address already exists"
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Database error while updating user profile: %s", exc)
        raise AuthServiceDatabaseError("Failed to update user profile") from exc


def change_user_password(
    db: Session,
    user: User,
    current_password: str,
    new_password: str,
) -> User:
    """Verify current password and persist a new bcrypt password hash."""
    if not verify_password(current_password, user.password_hash):
        raise InvalidCredentialsError("Current password is incorrect")

    user.password_hash = hash_password(new_password)
    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Database error while changing password: %s", exc)
        raise AuthServiceDatabaseError("Failed to update password") from exc

