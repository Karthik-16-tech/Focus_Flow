from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.dashboard import DashboardPersonalizationOut, RoadmapItemOut
from app.services.personalization_service import build_personalization
from app.services.student_service import serialize_student_profile

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/overview", response_model=DashboardPersonalizationOut)
def dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardPersonalizationOut:
    profile = serialize_student_profile(db, current_user)
    return build_personalization(profile)


@router.get("/recommendations", response_model=DashboardPersonalizationOut)
def dashboard_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardPersonalizationOut:
    profile = serialize_student_profile(db, current_user)
    return build_personalization(profile)


@router.get("/learning-roadmap", response_model=list[RoadmapItemOut])
def dashboard_roadmap(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[RoadmapItemOut]:
    profile = serialize_student_profile(db, current_user)
    return build_personalization(profile).learningRoadmap
