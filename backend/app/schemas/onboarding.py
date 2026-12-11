from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class OnboardingStepSaveRequest(BaseModel):
    response_data: dict[str, Any] = Field(default_factory=dict)
    is_completed: bool = True


class OnboardingStepOut(BaseModel):
    step_number: int
    response_data: dict[str, Any]
    is_completed: bool
    updated_at: datetime


class OnboardingProgressOut(BaseModel):
    current_step: int
    completed_steps: list[int]
    completion_percentage: int
    completed_at: datetime | None = None


class OnboardingResponsesOut(BaseModel):
    steps: list[OnboardingStepOut]
    merged: dict[str, Any]


class OnboardingCompleteResponse(BaseModel):
    onboarding_completed: bool
    completion_percentage: int
    completed_at: datetime
