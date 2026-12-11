from typing import Any

from pydantic import BaseModel, Field


class StudentProfileOut(BaseModel):
    photo: str = ""
    fullName: str = ""
    preferredName: str = ""
    education: str = ""
    language: str = ""
    timezone: str = ""

    university: str = ""
    degree: str = ""
    department: str = ""
    year: str = ""
    semester: str = ""
    cgpa: str = ""
    targetCgpa: str = ""
    subjects: list[str] = Field(default_factory=list)

    careers: list[str] = Field(default_factory=list)
    mainGoal: str = ""
    haveSkills: list[str] = Field(default_factory=list)
    learnSkills: list[str] = Field(default_factory=list)
    milestone: str = ""

    githubConnected: bool = False
    projects: list[dict[str, Any]] = Field(default_factory=list)

    interned: bool = False
    internships: list[dict[str, Any]] = Field(default_factory=list)

    achievementTypes: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)

    studyTime: str = ""
    sessionLength: str = ""
    hours: int = 20
    days: list[str] = Field(default_factory=list)

    tone: str = "Direct & Practical"
    focusAreas: list[str] = Field(default_factory=list)
    nudges: bool = True

    onboardingCompleted: bool = False
    currentStep: int = 1
    completedSteps: list[int] = Field(default_factory=list)


class StudentProfilePatch(BaseModel):
    photo: str | None = None
    fullName: str | None = None
    preferredName: str | None = None
    education: str | None = None
    language: str | None = None
    timezone: str | None = None

    university: str | None = None
    degree: str | None = None
    department: str | None = None
    year: str | None = None
    semester: str | None = None
    cgpa: str | None = None
    targetCgpa: str | None = None
    subjects: list[str] | None = None

    careers: list[str] | None = None
    mainGoal: str | None = None
    haveSkills: list[str] | None = None
    learnSkills: list[str] | None = None
    milestone: str | None = None

    githubConnected: bool | None = None
    projects: list[dict[str, Any]] | None = None

    interned: bool | None = None
    internships: list[dict[str, Any]] | None = None

    achievementTypes: list[str] | None = None
    achievements: list[str] | None = None

    studyTime: str | None = None
    sessionLength: str | None = None
    hours: int | None = None
    days: list[str] | None = None

    tone: str | None = None
    focusAreas: list[str] | None = None
    nudges: bool | None = None
