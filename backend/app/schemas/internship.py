from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

InternshipStatus = Literal[
    "Saved",
    "Preparing",
    "Applied",
    "Interview Scheduled",
    "Selected",
    "Rejected",
    "Ongoing",
    "Completed",
]

InternshipType = Literal["Full-time", "Part-time"]
WorkMode = Literal["Remote", "Hybrid", "On-site"]


class InternshipCreate(BaseModel):
    company_name: str = Field(min_length=1, max_length=180)
    role: str = Field(min_length=1, max_length=180)
    domain: str = Field(default="", max_length=120)
    internship_type: InternshipType = "Full-time"
    work_mode: WorkMode = "Remote"
    start_date: str = Field(default="", max_length=40)
    end_date: str = Field(default="", max_length=40)
    application_deadline: str = Field(default="", max_length=40)
    application_url: str = Field(default="", max_length=500)
    application_status: InternshipStatus = "Saved"
    stipend: str = Field(default="", max_length=80)
    duration: str = Field(default="", max_length=80)
    cover_image: str = Field(default="")
    is_saved_opportunity: bool = False


class InternshipStatusPatch(BaseModel):
    application_status: InternshipStatus


class InternshipOut(BaseModel):
    id: int
    company_name: str
    role: str
    domain: str
    internship_type: str
    work_mode: str
    start_date: str
    end_date: str
    application_deadline: str
    application_url: str
    application_status: str
    stipend: str
    duration: str
    cover_image: str
    is_saved_opportunity: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class InternshipOpportunityOut(BaseModel):
    id: str
    company_name: str
    logo_key: str
    role: str
    domain: str
    location: str
    internship_type: str
    work_mode: str
    stipend: str
    duration: str
    application_deadline: str
    application_url: str
    eligibility: str
    required_skills: list[str]
    match_score: int
    match_reason: str
    is_demo: bool = True


class InternshipDiscoverResponse(BaseModel):
    is_demo_source: bool = True
    disclaimer: str
    recommended: list[InternshipOpportunityOut]
    results: list[InternshipOpportunityOut]
