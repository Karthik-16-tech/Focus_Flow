from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.student import StudentProfileOut, StudentProfilePatch
from app.services.student_service import patch_student_profile, serialize_student_profile

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("/me", response_model=StudentProfileOut)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentProfileOut:
    return serialize_student_profile(db, current_user)


@router.patch("/me", response_model=StudentProfileOut)
def update_my_profile(
    payload: StudentProfilePatch,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentProfileOut:
    return patch_student_profile(db, current_user, payload)
