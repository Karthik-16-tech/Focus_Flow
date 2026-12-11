"""Add student_internships table.

Revision ID: 0002_internships
Revises: 0001_initial
Create Date: 2026-12-11
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_internships"
down_revision: Union[str, Sequence[str], None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "student_internships",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("company_name", sa.String(length=180), nullable=False),
        sa.Column("role", sa.String(length=180), nullable=False),
        sa.Column("domain", sa.String(length=120), nullable=False),
        sa.Column("internship_type", sa.String(length=40), nullable=False),
        sa.Column("work_mode", sa.String(length=40), nullable=False),
        sa.Column("start_date", sa.String(length=40), nullable=False),
        sa.Column("end_date", sa.String(length=40), nullable=False),
        sa.Column("application_deadline", sa.String(length=40), nullable=False),
        sa.Column("application_url", sa.String(length=500), nullable=False),
        sa.Column("application_status", sa.String(length=60), nullable=False),
        sa.Column("stipend", sa.String(length=80), nullable=False),
        sa.Column("duration", sa.String(length=80), nullable=False),
        sa.Column("cover_image", sa.Text(), nullable=False),
        sa.Column("is_saved_opportunity", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_student_internships_user_id", "student_internships", ["user_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_student_internships_user_id", table_name="student_internships")
    op.drop_table("student_internships")
