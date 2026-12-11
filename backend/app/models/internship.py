from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class StudentInternship(Base):
    __tablename__ = "student_internships"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    company_name: Mapped[str] = mapped_column(String(180), nullable=False)
    role: Mapped[str] = mapped_column(String(180), nullable=False)
    domain: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    internship_type: Mapped[str] = mapped_column(String(40), nullable=False, default="Full-time")
    work_mode: Mapped[str] = mapped_column(String(40), nullable=False, default="Remote")
    start_date: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    end_date: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    application_deadline: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    application_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    application_status: Mapped[str] = mapped_column(String(60), nullable=False, default="Saved")
    stipend: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    duration: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    cover_image: Mapped[str] = mapped_column(Text, nullable=False, default="")
    is_saved_opportunity: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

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

    user = relationship("User")
