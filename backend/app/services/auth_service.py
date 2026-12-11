from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.models.onboarding import OnboardingProgress
from app.models.refresh_token import RefreshToken
from app.models.student_profile import StudentProfile
from app.models.user import User


def register_user(db: Session, full_name: str, email: str, password: str) -> tuple[User, str, str]:
    normalized_email = email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(password),
        onboarding_completed=False,
    )
    db.add(user)
    db.flush()

    profile = StudentProfile(
        user_id=user.id,
        full_name=user.full_name,
        preferred_name=user.full_name.split()[0] if user.full_name else "",
    )
    progress = OnboardingProgress(
        user_id=user.id,
        current_step=1,
        completed_steps=[],
        completion_percentage=0,
    )
    db.add(profile)
    db.add(progress)

    access_token = create_access_token(str(user.id))
    raw_refresh, refresh_hash, expires_at = generate_refresh_token()
    db.add(RefreshToken(user_id=user.id, token_hash=refresh_hash, expires_at=expires_at))
    db.commit()
    db.refresh(user)
    return user, access_token, raw_refresh


def login_user(db: Session, email: str, password: str) -> tuple[User, str, str]:
    normalized_email = email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    access_token = create_access_token(str(user.id))
    raw_refresh, refresh_hash, expires_at = generate_refresh_token()
    db.add(RefreshToken(user_id=user.id, token_hash=refresh_hash, expires_at=expires_at))
    db.commit()
    db.refresh(user)
    return user, access_token, raw_refresh


def rotate_refresh_token(db: Session, raw_refresh_token: str | None) -> tuple[str, str]:
    if not raw_refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token missing.")

    token_hash = hash_refresh_token(raw_refresh_token)
    record = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if record is None or record.revoked:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token.")

    expires_at = record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= datetime.now(timezone.utc):
        record.revoked = True
        db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired.")

    record.revoked = True
    new_access = create_access_token(str(record.user_id))
    new_raw_refresh, new_hash, new_expires_at = generate_refresh_token()
    db.add(RefreshToken(user_id=record.user_id, token_hash=new_hash, expires_at=new_expires_at))
    db.commit()
    return new_access, new_raw_refresh


def revoke_refresh_token(db: Session, raw_refresh_token: str | None) -> None:
    if not raw_refresh_token:
        return
    token_hash = hash_refresh_token(raw_refresh_token)
    record = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if record is not None and not record.revoked:
        record.revoked = True
        db.commit()
