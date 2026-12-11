from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.internship import StudentInternship
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.internship import (
    InternshipCreate,
    InternshipDiscoverResponse,
    InternshipOpportunityOut,
)

# Clearly labeled demonstration opportunities until an external verified job feed is connected.
DEMO_OPPORTUNITIES: list[dict] = [
    {
        "id": "demo-google-swe",
        "company_name": "Google",
        "logo_key": "google",
        "role": "Software Engineering Intern",
        "domain": "Software Development",
        "location": "Bengaluru / Remote",
        "internship_type": "Full-time",
        "work_mode": "Remote",
        "stipend": "Paid",
        "duration": "3 months",
        "application_deadline": "Sample Listing",
        "application_url": "https://careers.google.com/students/",
        "eligibility": "Undergraduate or Master's students in Computer Science or related technical field.",
        "required_skills": ["TypeScript", "Python", "Data Structures", "React"],
    },
    {
        "id": "demo-microsoft-pm",
        "company_name": "Microsoft",
        "logo_key": "microsoft",
        "role": "Product Intern",
        "domain": "Product Management",
        "location": "Hyderabad",
        "internship_type": "Full-time",
        "work_mode": "Hybrid",
        "stipend": "Paid",
        "duration": "6 months",
        "application_deadline": "Sample Listing",
        "application_url": "https://careers.microsoft.com/students/",
        "eligibility": "Students passionate about product strategy, user research, and cross-functional execution.",
        "required_skills": ["Product Strategy", "Figma", "User Research", "Analytics"],
    },
    {
        "id": "demo-stripe-ds",
        "company_name": "Stripe",
        "logo_key": "stripe",
        "role": "Data Science Intern",
        "domain": "Data & Analytics",
        "location": "Bengaluru",
        "internship_type": "Full-time",
        "work_mode": "On-site",
        "stipend": "Paid",
        "duration": "3 months",
        "application_deadline": "Sample Listing",
        "application_url": "https://stripe.com/jobs/university",
        "eligibility": "Students with strong SQL, Python, and statistical modeling foundations.",
        "required_skills": ["Python", "SQL", "Pandas", "Machine Learning"],
    },
    {
        "id": "demo-figma-ux",
        "company_name": "Figma",
        "logo_key": "figma",
        "role": "UI/UX Design Intern",
        "domain": "UI/UX Design",
        "location": "Remote",
        "internship_type": "Full-time",
        "work_mode": "Remote",
        "stipend": "Paid",
        "duration": "3 months",
        "application_deadline": "Sample Listing",
        "application_url": "https://www.figma.com/careers/",
        "eligibility": "Design students with a portfolio showcasing systems thinking and interactive prototypes.",
        "required_skills": ["Figma", "Design Systems", "Prototyping", "UI Design"],
    },
    {
        "id": "demo-openai-ai",
        "company_name": "Anthropic / AI Lab",
        "logo_key": "ai",
        "role": "Applied AI Engineering Intern",
        "domain": "Artificial Intelligence",
        "location": "Remote",
        "internship_type": "Full-time",
        "work_mode": "Remote",
        "stipend": "Paid",
        "duration": "6 months",
        "application_deadline": "Sample Listing",
        "application_url": "https://www.anthropic.com/careers",
        "eligibility": "Students experienced with Python, PyTorch, and LLM evaluation workflows.",
        "required_skills": ["Python", "PyTorch", "RAG", "FastAPI"],
    },
]


def list_student_internships(db: Session, user: User) -> list[StudentInternship]:
    return list(
        db.scalars(
            select(StudentInternship)
            .where(StudentInternship.user_id == user.id)
            .order_by(StudentInternship.created_at.desc())
        )
    )


def create_student_internship(db: Session, user: User, payload: InternshipCreate) -> StudentInternship:
    item = StudentInternship(
        user_id=user.id,
        company_name=payload.company_name.strip(),
        role=payload.role.strip(),
        domain=payload.domain.strip(),
        internship_type=payload.internship_type,
        work_mode=payload.work_mode,
        start_date=payload.start_date.strip(),
        end_date=payload.end_date.strip(),
        application_deadline=payload.application_deadline.strip(),
        application_url=payload.application_url.strip(),
        application_status=payload.application_status,
        stipend=payload.stipend.strip(),
        duration=payload.duration.strip(),
        cover_image=payload.cover_image,
        is_saved_opportunity=payload.is_saved_opportunity,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update_internship_status(
    db: Session,
    user: User,
    internship_id: int,
    new_status: str,
) -> StudentInternship:
    item = db.scalar(
        select(StudentInternship).where(
            StudentInternship.id == internship_id,
            StudentInternship.user_id == user.id,
        )
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Internship not found.")
    item.application_status = new_status
    db.commit()
    db.refresh(item)
    return item


def delete_student_internship(db: Session, user: User, internship_id: int) -> None:
    item = db.scalar(
        select(StudentInternship).where(
            StudentInternship.id == internship_id,
            StudentInternship.user_id == user.id,
        )
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Internship not found.")
    db.delete(item)
    db.commit()


def _score_opportunity(opp: dict, profile: StudentProfile | None) -> tuple[int, str]:
    if profile is None:
        return 75, "General student match"
    score = 60
    reasons: list[str] = []
    goal_text = " ".join([profile.main_goal or "", *(profile.careers or [])]).lower()
    if opp["domain"].lower() in goal_text or any(w in goal_text for w in opp["domain"].lower().split()):
        score += 25
        reasons.append(f"Aligns with your {profile.main_goal or opp['domain']} goal")

    student_skills = {s.lower() for s in (*(profile.have_skills or []), *(profile.learn_skills or []))}
    matched_skills = [s for s in opp["required_skills"] if s.lower() in student_skills]
    if matched_skills:
        score += min(15, len(matched_skills) * 5)
        reasons.append(f"Matches skills: {', '.join(matched_skills[:2])}")

    return min(98, score), (reasons[0] if reasons else "Recommended from your onboarding profile")


def discover_opportunities(
    db: Session,
    user: User,
    q: str = "",
    domain: str = "",
    location: str = "",
    work_mode: str = "",
    stipend: str = "",
    duration: str = "",
) -> InternshipDiscoverResponse:
    profile = db.scalar(select(StudentProfile).where(StudentProfile.user_id == user.id))

    scored: list[InternshipOpportunityOut] = []
    for opp in DEMO_OPPORTUNITIES:
        score, reason = _score_opportunity(opp, profile)
        scored.append(
            InternshipOpportunityOut(
                **opp,
                match_score=score,
                match_reason=reason,
                is_demo=True,
            )
        )

    scored.sort(key=lambda x: x.match_score, reverse=True)
    recommended = scored[:3]

    q_lower = q.strip().lower()
    filtered: list[InternshipOpportunityOut] = []
    for item in scored:
        if q_lower:
            haystack = " ".join(
                [item.role, item.company_name, item.domain, *item.required_skills]
            ).lower()
            if q_lower not in haystack:
                continue
        if domain and domain.lower() != "all" and item.domain.lower() != domain.lower():
            continue
        if location and location.lower() != "all" and location.lower() not in item.location.lower():
            continue
        if work_mode and work_mode.lower() != "all" and item.work_mode.lower() != work_mode.lower():
            continue
        if stipend and stipend.lower() != "all" and item.stipend.lower() != stipend.lower():
            continue
        if duration and duration.lower() != "all" and item.duration.lower() != duration.lower():
            continue
        filtered.append(item)

    return InternshipDiscoverResponse(
        is_demo_source=True,
        disclaimer="Demonstration opportunities matched to your onboarding profile. Verify official deadlines before applying.",
        recommended=recommended,
        results=filtered,
    )
