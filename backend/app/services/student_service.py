from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.onboarding import OnboardingProgress
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.student import StudentProfileOut, StudentProfilePatch

CAMEL_TO_COLUMN: dict[str, str] = {
    "photo": "photo",
    "fullName": "full_name",
    "preferredName": "preferred_name",
    "education": "education",
    "language": "language",
    "timezone": "timezone",
    "university": "university",
    "degree": "degree",
    "department": "department",
    "year": "year",
    "semester": "semester",
    "cgpa": "cgpa",
    "targetCgpa": "target_cgpa",
    "subjects": "subjects",
    "careers": "careers",
    "mainGoal": "main_goal",
    "haveSkills": "have_skills",
    "learnSkills": "learn_skills",
    "milestone": "milestone",
    "githubConnected": "github_connected",
    "projects": "projects",
    "interned": "interned",
    "internships": "internships",
    "achievementTypes": "achievement_types",
    "achievements": "achievements",
    "studyTime": "study_time",
    "sessionLength": "session_length",
    "hours": "hours",
    "days": "days",
    "tone": "tone",
    "focusAreas": "focus_areas",
    "nudges": "nudges",
}


def get_or_create_student_profile(db: Session, user: User) -> StudentProfile:
    profile = db.scalar(select(StudentProfile).where(StudentProfile.user_id == user.id))
    if profile is None:
        profile = StudentProfile(
            user_id=user.id,
            full_name=user.full_name,
            preferred_name=user.full_name.split()[0] if user.full_name else "",
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def apply_profile_fields(profile: StudentProfile, data: dict[str, Any]) -> None:
    for camel_key, column_name in CAMEL_TO_COLUMN.items():
        if camel_key in data and data[camel_key] is not None:
            setattr(profile, column_name, data[camel_key])


def serialize_student_profile(db: Session, user: User) -> StudentProfileOut:
    profile = get_or_create_student_profile(db, user)
    progress = db.scalar(select(OnboardingProgress).where(OnboardingProgress.user_id == user.id))

    return StudentProfileOut(
        photo=profile.photo,
        fullName=profile.full_name,
        preferredName=profile.preferred_name,
        education=profile.education,
        language=profile.language,
        timezone=profile.timezone,
        university=profile.university,
        degree=profile.degree,
        department=profile.department,
        year=profile.year,
        semester=profile.semester,
        cgpa=profile.cgpa,
        targetCgpa=profile.target_cgpa,
        subjects=profile.subjects or [],
        careers=profile.careers or [],
        mainGoal=profile.main_goal,
        haveSkills=profile.have_skills or [],
        learnSkills=profile.learn_skills or [],
        milestone=profile.milestone,
        githubConnected=profile.github_connected,
        projects=profile.projects or [],
        interned=profile.interned,
        internships=profile.internships or [],
        achievementTypes=profile.achievement_types or [],
        achievements=profile.achievements or [],
        studyTime=profile.study_time,
        sessionLength=profile.session_length,
        hours=profile.hours,
        days=profile.days or [],
        tone=profile.tone,
        focusAreas=profile.focus_areas or [],
        nudges=profile.nudges,
        onboardingCompleted=user.onboarding_completed,
        currentStep=progress.current_step if progress else 1,
        completedSteps=list(progress.completed_steps or []) if progress else [],
    )


def patch_student_profile(db: Session, user: User, patch: StudentProfilePatch) -> StudentProfileOut:
    profile = get_or_create_student_profile(db, user)
    apply_profile_fields(profile, patch.model_dump(exclude_none=True))
    if patch.fullName:
        user.full_name = patch.fullName.strip()
    db.commit()
    db.refresh(profile)
    return serialize_student_profile(db, user)
