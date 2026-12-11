from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.onboarding import (
    OnboardingCompleteResponse,
    OnboardingProgressOut,
    OnboardingResponsesOut,
    OnboardingStepOut,
    OnboardingStepSaveRequest,
)
from app.services.onboarding_service import (
    complete_onboarding,
    get_all_responses,
    get_progress,
    get_step_response,
    save_step_response,
)

router = APIRouter(prefix="/onboarding", tags=["Onboarding"])


@router.get("/progress", response_model=OnboardingProgressOut)
def read_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingProgressOut:
    return get_progress(db, current_user)


@router.get("/responses", response_model=OnboardingResponsesOut)
def read_all_responses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingResponsesOut:
    return get_all_responses(db, current_user)


@router.get("/steps/{step_number}", response_model=OnboardingStepOut)
def read_step(
    step_number: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingStepOut:
    return get_step_response(db, current_user, step_number)


@router.put("/steps/{step_number}", response_model=OnboardingProgressOut)
def upsert_step(
    step_number: int,
    payload: OnboardingStepSaveRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingProgressOut:
    return save_step_response(db, current_user, step_number, payload.response_data, payload.is_completed)


@router.post("/complete", response_model=OnboardingCompleteResponse)
def finish_onboarding(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingCompleteResponse:
    return complete_onboarding(db, current_user)
