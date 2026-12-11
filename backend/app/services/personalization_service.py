from app.schemas.dashboard import (
    DashboardPersonalizationOut,
    InternshipCategoryOut,
    RoadmapItemOut,
    SuggestedActivityOut,
    SuggestedProjectOut,
)
from app.schemas.student import StudentProfileOut

DOMAIN_BLUEPRINTS: dict[str, dict] = {
    "UI/UX Design": {
        "roadmap": [
            ("ui-1", "Design Systems & Component Tokens", "Week 1-2", "Build reusable typography, color, and spacing systems in Figma."),
            ("ui-2", "User Research & Usability Testing", "Week 3-4", "Run structured user interviews and synthesize actionable UX flows."),
            ("ui-3", "Interactive Prototyping & Micro-interactions", "Week 5-6", "Ship high-fidelity clickable prototypes and handoff specs."),
        ],
        "projects": [
            ("Campus Transit Redesign Case Study", "End-to-end mobile UX case study with accessibility audit and interactive prototype.", ["Figma", "Design Systems", "Prototyping"], "Intermediate"),
            ("AI Study Companion Interface", "Responsive web workspace focused on distraction-free note taking and focus sessions.", ["UI Design", "React", "Tailwind CSS"], "Intermediate"),
        ],
        "internships": [
            ("Product Design Intern", "UI/UX & Design Systems", "Matches your UI/UX Design track and portfolio focus."),
            ("UX Research & Prototyping Intern", "User Experience", "Aligned with user-centered product validation."),
        ],
        "activities": [
            ("Design Critique & Wireframe Sprint", "09:30 AM", "45 mins", "Design"),
            ("Usability Heuristics Review", "02:00 PM", "30 mins", "Research"),
        ],
    },
    "Artificial Intelligence": {
        "roadmap": [
            ("ai-1", "Python & Linear Algebra Foundations", "Week 1-2", "Solidify matrix calculus, NumPy vectorization, and data pipelines."),
            ("ai-2", "Supervised Learning & PyTorch Modeling", "Week 3-4", "Train, evaluate, and regularize neural architectures on real datasets."),
            ("ai-3", "LLM Applications & RAG Systems", "Week 5-6", "Build retrieval-augmented generation workflows with evaluation metrics."),
        ],
        "projects": [
            ("Academic PDF Copilot (RAG)", "Semantic search and citation-backed Q&A assistant for lecture notes.", ["Python", "PyTorch", "Embeddings"], "Intermediate"),
            ("Real-Time Study Focus Classifier", "Lightweight computer-vision or behavioral productivity model with clean dashboard telemetry.", ["Python", "Scikit-learn", "FastAPI"], "Advanced"),
        ],
        "internships": [
            ("Machine Learning Engineering Intern", "Applied AI", "Matches your Artificial Intelligence goal and technical stack."),
            ("AI Product & Research Intern", "LLM Systems", "Builds production experience with model evaluation and APIs."),
        ],
        "activities": [
            ("Model Experimentation & Ablation Block", "10:00 AM", "60 mins", "AI / ML"),
            ("Read & Summarize 1 ArXiv Paper", "04:30 PM", "30 mins", "Research"),
        ],
    },
    "Data Science": {
        "roadmap": [
            ("ds-1", "SQL & Exploratory Data Analysis", "Week 1-2", "Master window functions, cohort queries, and data cleaning."),
            ("ds-2", "Statistical Inference & Predictive Modeling", "Week 3-4", "Apply hypothesis testing, regression, and tree-based ensembles."),
            ("ds-3", "Executive Storytelling & Dashboards", "Week 5-6", "Translate model metrics into clear visual narratives."),
        ],
        "projects": [
            ("Student Retention & Performance Analytics", "Interactive notebook + dashboard uncovering study habit correlations.", ["Python", "Pandas", "SQL"], "Beginner"),
            ("Predictive Placement Readiness Index", "End-to-end feature engineering and calibrated classification pipeline.", ["Scikit-learn", "SQL", "Visualization"], "Intermediate"),
        ],
        "internships": [
            ("Data Science Intern", "Analytics & Modeling", "Aligned with your Data Science career goal."),
            ("Product Analytics Intern", "Decision Science", "Combines SQL experimentation with user metrics."),
        ],
        "activities": [
            ("SQL & Feature Engineering Practice", "09:00 AM", "45 mins", "Data"),
            ("Dataset Exploration & Notebook Writeup", "03:00 PM", "45 mins", "Analytics"),
        ],
    },
    "Software Development": {
        "roadmap": [
            ("sd-1", "Data Structures & Clean Architecture", "Week 1-2", "Strengthen problem solving and modular TypeScript/Python design."),
            ("sd-2", "Full-Stack APIs & Relational Databases", "Week 3-4", "Build authenticated REST services backed by MySQL migrations."),
            ("sd-3", "Testing, CI/CD & Production Deployment", "Week 5-6", "Write automated integration tests and ship a live portfolio app."),
        ],
        "projects": [
            ("FocusFlow Habit & Task API", "RESTful backend with JWT auth, rate limiting, and structured analytics endpoints.", ["TypeScript", "FastAPI", "MySQL"], "Intermediate"),
            ("Collaborative Study Room Web App", "Real-time Pomodoro & shared milestone board for student teams.", ["React", "TypeScript", "WebSockets"], "Intermediate"),
        ],
        "internships": [
            ("Software Engineering Intern", "Full-Stack Web", "Matches your Software Development direction."),
            ("Backend Platform Intern", "APIs & Distributed Systems", "Builds production database and API reliability skills."),
        ],
        "activities": [
            ("Algorithm & Problem Solving Block", "09:00 AM", "45 mins", "Engineering"),
            ("Feature Build & Unit Testing", "02:30 PM", "60 mins", "Project"),
        ],
    },
}


def _match_blueprint(profile: StudentProfileOut) -> dict:
    combined = " ".join([profile.mainGoal, *(profile.careers or [])]).lower()
    if "ui" in combined or "ux" in combined or "design" in combined:
        return DOMAIN_BLUEPRINTS["UI/UX Design"]
    if "ai" in combined or "artificial" in combined or "machine" in combined:
        return DOMAIN_BLUEPRINTS["Artificial Intelligence"]
    if "data" in combined or "analytics" in combined:
        return DOMAIN_BLUEPRINTS["Data Science"]
    return DOMAIN_BLUEPRINTS["Software Development"]


def build_personalization(profile: StudentProfileOut) -> DashboardPersonalizationOut:
    greeting_name = (profile.preferredName or profile.fullName or "Student").strip().split()[0]
    academic_parts = [part for part in [profile.year, profile.degree, profile.department] if part and part.strip()]
    academic_summary = " · ".join(academic_parts) if academic_parts else (profile.education or "FocusFlow Student")
    main_goal_label = profile.mainGoal or (profile.careers[0] if profile.careers else "Set your career goal")

    have_set = {s.lower() for s in (profile.haveSkills or [])}
    skill_gap_list = [s for s in (profile.learnSkills or []) if s.lower() not in have_set]

    blueprint = _match_blueprint(profile)
    roadmap: list[RoadmapItemOut] = []
    for idx, (item_id, title, phase, reason) in enumerate(blueprint["roadmap"]):
        roadmap.append(
            RoadmapItemOut(
                id=item_id,
                title=title,
                phase=phase,
                status="in_progress" if idx == 0 else "upcoming",
                reason=reason,
            )
        )
    if skill_gap_list:
        roadmap.append(
            RoadmapItemOut(
                id="skill-gap-1",
                title=f"Skill Bridge: {', '.join(skill_gap_list[:3])}",
                phase="Ongoing",
                status="in_progress",
                reason="Directly targets the skills you selected to learn during onboarding.",
            )
        )

    daily_plan = [
        SuggestedActivityOut(
            title=title,
            timeLabel=profile.studyTime or time_label,
            duration=profile.sessionLength or duration,
            category=category,
        )
        for title, time_label, duration, category in blueprint["activities"]
    ]
    if profile.subjects:
        daily_plan.append(
            SuggestedActivityOut(
                title=f"Review {profile.subjects[0]} core concepts",
                timeLabel="Evening",
                duration=profile.sessionLength or "45 mins",
                category="Academics",
            )
        )

    completion_checks = [
        bool(profile.fullName),
        bool(profile.university or profile.education),
        bool(profile.mainGoal or profile.careers),
        bool(profile.projects),
        bool(profile.internships or profile.interned is not None),
        bool(profile.achievements or profile.achievementTypes),
        bool(profile.studyTime),
        bool(profile.tone),
    ]
    completion_pct = max(25, int(round((sum(1 for c in completion_checks if c) / len(completion_checks)) * 100)))

    return DashboardPersonalizationOut(
        greetingName=greeting_name,
        academicSummary=academic_summary,
        mainGoalLabel=main_goal_label,
        skillGapList=skill_gap_list,
        profileCompletionPct=completion_pct,
        achievementsCount=len(profile.achievements or []) or len(profile.achievementTypes or []),
        internshipsCount=len(profile.internships or []),
        projectsCount=len(profile.projects or []),
        learningRoadmap=roadmap,
        suggestedProjects=[
            SuggestedProjectOut(title=t, description=d, skills=sk, difficulty=diff)
            for t, d, sk, diff in blueprint["projects"]
        ],
        internshipCategories=[
            InternshipCategoryOut(role=r, domain=dom, matchReason=mr)
            for r, dom, mr in blueprint["internships"]
        ],
        dailyActionPlan=daily_plan,
        weeklyStudyTargetHours=profile.hours or 20,
        preferredStudyWindow=profile.studyTime or "Morning",
        assistantTone=profile.tone or "Direct & Practical",
    )
