from datetime import datetime, timezone
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    # Step 1: Personal identity
    photo: Mapped[str] = mapped_column(Text, nullable=False, default="")
    full_name: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    preferred_name: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    education: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    language: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    timezone: Mapped[str] = mapped_column(String(120), nullable=False, default="")

    # Step 2: Academic context
    university: Mapped[str] = mapped_column(String(180), nullable=False, default="")
    degree: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    department: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    year: Mapped[str] = mapped_column(String(60), nullable=False, default="")
    semester: Mapped[str] = mapped_column(String(60), nullable=False, default="")
    cgpa: Mapped[str] = mapped_column(String(30), nullable=False, default="")
    target_cgpa: Mapped[str] = mapped_column(String(30), nullable=False, default="")
    subjects: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    # Step 3: Career & skills
    careers: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    main_goal: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    have_skills: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    learn_skills: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    milestone: Mapped[str] = mapped_column(String(255), nullable=False, default="")

    # Step 4: Projects
    github_connected: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    projects: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)

    # Step 5: Internships
    interned: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    internships: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)

    # Step 6: Achievements
    achievement_types: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    achievements: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    # Step 7: Study rhythm
    study_time: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    session_length: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    hours: Mapped[int] = mapped_column(Integer, nullable=False, default=20)
    days: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    # Step 8: AI Copilot
    tone: Mapped[str] = mapped_column(String(80), nullable=False, default="Direct & Practical")
    focus_areas: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    nudges: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    user = relationship("User", back_populates="student_profile")
