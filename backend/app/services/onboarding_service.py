from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.onboarding import OnboardingProgress, OnboardingResponse
from app.models.user import User
from app.schemas.onboarding import (
    OnboardingCompleteResponse,
    OnboardingProgressOut,
    OnboardingResponsesOut,
    OnboardingStepOut,
)
from app.services.student_service import apply_profile_fields, get_or_create_student_profile

TOTAL_STEPS = 8


def get_or_create_progress(db: Session, user: User) -> OnboardingProgress:
    progress = db.scalar(select(OnboardingProgress).where(OnboardingProgress.user_id == user.id))
    if progress is None:
        progress = OnboardingProgress(
            user_id=user.id,
            current_step=1,
            completed_steps=[],
            completion_percentage=0,
        )
        db.add(progress)
        db.commit()
        db.refresh(progress)
    return progress


def get_progress(db: Session, user: User) -> OnboardingProgressOut:
    progress = get_or_create_progress(db, user)
    return OnboardingProgressOut(
        current_step=progress.current_step,
        completed_steps=sorted(set(progress.completed_steps or [])),
        completion_percentage=progress.completion_percentage,
        completed_at=progress.completed_at,
    )


def get_step_response(db: Session, user: User, step_number: int) -> OnboardingStepOut:
    if step_number < 1 or step_number > TOTAL_STEPS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Step number must be between 1 and 8.")
    row = db.scalar(
        select(OnboardingResponse).where(
            OnboardingResponse.user_id == user.id,
            OnboardingResponse.step_number == step_number,
        )
    )
    if row is None:
        return OnboardingStepOut(
            step_number=step_number,
            response_data={},
            is_completed=False,
            updated_at=datetime.now(timezone.utc),
        )
    return OnboardingStepOut(
        step_number=row.step_number,
        response_data=row.response_data or {},
        is_completed=row.is_completed,
        updated_at=row.updated_at,
    )


def get_all_responses(db: Session, user: User) -> OnboardingResponsesOut:
    rows = list(
        db.scalars(
            select(OnboardingResponse)
            .where(OnboardingResponse.user_id == user.id)
            .order_by(OnboardingResponse.step_number.asc())
        )
    )
    merged: dict[str, Any] = {}
    steps: list[OnboardingStepOut] = []
    for row in rows:
        data = row.response_data or {}
        merged.update(data)
        steps.append(
            OnboardingStepOut(
                step_number=row.step_number,
                response_data=data,
                is_completed=row.is_completed,
                updated_at=row.updated_at,
            )
        )
    return OnboardingResponsesOut(steps=steps, merged=merged)


def save_step_response(
    db: Session,
    user: User,
    step_number: int,
    response_data: dict[str, Any],
    is_completed: bool,
) -> OnboardingProgressOut:
    if step_number < 1 or step_number > TOTAL_STEPS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Step number must be between 1 and 8.")

    row = db.scalar(
        select(OnboardingResponse).where(
            OnboardingResponse.user_id == user.id,
            OnboardingResponse.step_number == step_number,
        )
    )
    if row is None:
        row = OnboardingResponse(
            user_id=user.id,
            step_number=step_number,
            response_data=response_data,
            is_completed=is_completed,
        )
        db.add(row)
    else:
        row.response_data = response_data
        row.is_completed = is_completed

    profile = get_or_create_student_profile(db, user)
    apply_profile_fields(profile, response_data)
    if response_data.get("fullName"):
        user.full_name = str(response_data["fullName"]).strip()

    progress = get_or_create_progress(db, user)
    completed = set(progress.completed_steps or [])
    if is_completed:
        completed.add(step_number)
    progress.completed_steps = sorted(completed)
    progress.current_step = min(TOTAL_STEPS, step_number + 1) if is_completed and step_number < TOTAL_STEPS else step_number
    progress.completion_percentage = int(round((len(completed) / TOTAL_STEPS) * 100))

    db.commit()
    db.refresh(progress)
    return OnboardingProgressOut(
        current_step=progress.current_step,
        completed_steps=list(progress.completed_steps),
        completion_percentage=progress.completion_percentage,
        completed_at=progress.completed_at,
    )


def complete_onboarding(db: Session, user: User) -> OnboardingCompleteResponse:
    profile = get_or_create_student_profile(db, user)
    if not (profile.full_name or user.full_name):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Full name is required to complete onboarding.")

    now = datetime.now(timezone.utc)
    user.onboarding_completed = True

    progress = get_or_create_progress(db, user)
    progress.completed_steps = list(range(1, TOTAL_STEPS + 1))
    progress.current_step = TOTAL_STEPS
    progress.completion_percentage = 100
    progress.completed_at = now

    db.commit()
    return OnboardingCompleteResponse(
        onboarding_completed=True,
        completion_percentage=100,
        completed_at=now,
    )
