from pydantic import BaseModel


class RoadmapItemOut(BaseModel):
    id: str
    title: str
    phase: str
    status: str
    reason: str


class SuggestedProjectOut(BaseModel):
    title: str
    description: str
    skills: list[str]
    difficulty: str


class InternshipCategoryOut(BaseModel):
    role: str
    domain: str
    matchReason: str


class SuggestedActivityOut(BaseModel):
    title: str
    timeLabel: str
    duration: str
    category: str


class DashboardPersonalizationOut(BaseModel):
    greetingName: str
    academicSummary: str
    mainGoalLabel: str
    skillGapList: list[str]
    profileCompletionPct: int
    achievementsCount: int
    internshipsCount: int
    projectsCount: int
    learningRoadmap: list[RoadmapItemOut]
    suggestedProjects: list[SuggestedProjectOut]
    internshipCategories: list[InternshipCategoryOut]
    dailyActionPlan: list[SuggestedActivityOut]
    weeklyStudyTargetHours: int
    preferredStudyWindow: str
    assistantTone: str
