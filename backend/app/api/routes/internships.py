from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.internship import (
    InternshipCreate,
    InternshipDiscoverResponse,
    InternshipOut,
    InternshipStatusPatch,
)
from app.services.internship_service import (
    create_student_internship,
    delete_student_internship,
    discover_opportunities,
    list_student_internships,
    update_internship_status,
)

router = APIRouter(prefix="/internships", tags=["Internships"])


@router.get("", response_model=list[InternshipOut])
def get_my_internships(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[InternshipOut]:
    return [InternshipOut.model_validate(item) for item in list_student_internships(db, current_user)]


@router.post("", response_model=InternshipOut, status_code=status.HTTP_201_CREATED)
def add_internship(
    payload: InternshipCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InternshipOut:
    item = create_student_internship(db, current_user, payload)
    return InternshipOut.model_validate(item)


@router.patch("/{internship_id}/status", response_model=InternshipOut)
def patch_internship_status(
    internship_id: int,
    payload: InternshipStatusPatch,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InternshipOut:
    item = update_internship_status(db, current_user, internship_id, payload.application_status)
    return InternshipOut.model_validate(item)


@router.delete("/{internship_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_internship(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    delete_student_internship(db, current_user, internship_id)


@router.get("/discover", response_model=InternshipDiscoverResponse)
def search_internships(
    q: str = Query(default=""),
    domain: str = Query(default=""),
    location: str = Query(default=""),
    work_mode: str = Query(default=""),
    stipend: str = Query(default=""),
    duration: str = Query(default=""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InternshipDiscoverResponse:
    return discover_opportunities(
        db,
        current_user,
        q=q,
        domain=domain,
        location=location,
        work_mode=work_mode,
        stipend=stipend,
        duration=duration,
    )
