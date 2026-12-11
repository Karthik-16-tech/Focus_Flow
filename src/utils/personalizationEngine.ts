import type {
  DashboardPersonalization,
  InternshipCategory,
  RoadmapItem,
  StudentProfile,
  SuggestedActivity,
  SuggestedProject,
} from "@/types/student";

type TrackBlueprint = {
  skills: string[];
  roadmap: Omit<RoadmapItem, "estimatedHours">[];
  projects: Omit<SuggestedProject, "difficulty">[];
  internshipRole: string;
  activities: string[];
};

const TRACK_BLUEPRINTS: Record<string, TrackBlueprint> = {
  "UI/UX Design": {
    skills: ["Figma", "Design Systems", "Prototyping", "User Research", "Accessibility"],
    roadmap: [
      { id: "ux-1", title: "Design Fundamentals & Visual Hierarchy", phase: "Foundation", focus: "UI/UX Design" },
      { id: "ux-2", title: "Component Libraries & Tokens in Figma", phase: "Core Craft", focus: "Design Systems" },
      { id: "ux-3", title: "Interactive Prototyping & Usability Testing", phase: "Portfolio", focus: "Case Studies" },
    ],
    projects: [
      { id: "p-ux-1", title: "Student Habit Tracker Design System", description: "Tokenized Figma library + interactive prototype", tags: ["Figma", "Tokens", "Prototyping"] },
      { id: "p-ux-2", title: "Campus Navigation Redesign", description: "End-to-end UX case study with usability metrics", tags: ["UX Research", "Wireframes"] },
    ],
    internshipRole: "Product & UI/UX Design Intern",
    activities: [
      "Audit and refine component spacing in Figma",
      "Document user flow & wireframe key screens",
      "Practice 1 micro-interaction prototype",
    ],
  },
  "Artificial Intelligence": {
    skills: ["Python", "PyTorch", "Linear Algebra", "LLM Evaluation", "Data Pipelines"],
    roadmap: [
      { id: "ai-1", title: "Python & Vectorized Math Foundations", phase: "Foundation", focus: "ML Core" },
      { id: "ai-2", title: "Neural Networks & Model Evaluation", phase: "Core Craft", focus: "Deep Learning" },
      { id: "ai-3", title: "End-to-End AI App Deployment", phase: "Portfolio", focus: "Applied AI" },
    ],
    projects: [
      { id: "p-ai-1", title: "Smart Study Notes RAG Assistant", description: "Semantic search & grounded Q&A over lecture PDFs", tags: ["Python", "Embeddings", "FastAPI"] },
      { id: "p-ai-2", title: "Exam Performance Predictor", description: "Feature engineering + calibrated classification pipeline", tags: ["Scikit-learn", "Pandas"] },
    ],
    internshipRole: "AI / Machine Learning Intern",
    activities: [
      "Implement and evaluate a baseline model notebook",
      "Review 1 ML paper or architecture breakdown",
      "Clean and validate training dataset features",
    ],
  },
  "Data Science": {
    skills: ["SQL", "Python", "Excel", "Power BI", "Statistical Modeling"],
    roadmap: [
      { id: "ds-1", title: "SQL Queries, Joins & Excel Analytics", phase: "Foundation", focus: "Data Wrangling" },
      { id: "ds-2", title: "Exploratory Analysis & Power BI Dashboards", phase: "Core Craft", focus: "Visualization" },
      { id: "ds-3", title: "Predictive Modeling & Storytelling", phase: "Portfolio", focus: "Insights" },
    ],
    projects: [
      { id: "p-ds-1", title: "Student Productivity Analytics Dashboard", description: "SQL + Power BI KPI tracker with cohort insights", tags: ["SQL", "Power BI", "Python"] },
      { id: "p-ds-2", title: "Placement Trends Exploratory Study", description: "Statistical analysis & interactive notebook", tags: ["Pandas", "Visualization"] },
    ],
    internshipRole: "Data Analytics & Science Intern",
    activities: [
      "Solve 3 intermediate SQL aggregation queries",
      "Build a clean summary chart in Python or BI",
      "Review statistical hypothesis testing notes",
    ],
  },
  "Software Development": {
    skills: ["TypeScript", "Data Structures", "System Design", "REST APIs", "Testing"],
    roadmap: [
      { id: "swe-1", title: "DSA Patterns & Clean Code", phase: "Foundation", focus: "Problem Solving" },
      { id: "swe-2", title: "Full-Stack APIs & Database Modeling", phase: "Core Craft", focus: "Backend + Frontend" },
      { id: "swe-3", title: "Automated Testing & Deployment", phase: "Portfolio", focus: "Production" },
    ],
    projects: [
      { id: "p-swe-1", title: "Collaborative Study Planner API", description: "Typed REST API with auth, tests, and caching", tags: ["TypeScript", "FastAPI", "SQL"] },
      { id: "p-swe-2", title: "Real-Time Pomodoro Room", description: "Responsive web app with session analytics", tags: ["React", "WebSockets"] },
    ],
    internshipRole: "Software Engineering Intern",
    activities: [
      "Solve 2 algorithmic problem-solving exercises",
      "Write unit tests for a core module",
      "Refactor and ship 1 feature branch",
    ],
  },
};

const DEFAULT_BLUEPRINT = TRACK_BLUEPRINTS["Software Development"]!;

function compactDegreeDept(degree: string, department: string): string {
  const dept = department.trim();
  if (!dept) return degree.trim();
  const shortDept = dept.toLowerCase().includes("computer science")
    ? "CSE"
    : dept.length > 18
      ? dept
          .split(/[\s&]+/)
          .filter(Boolean)
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("")
      : dept;
  return `${degree.trim()} ${shortDept}`.trim();
}

export function generatePersonalization(profile: StudentProfile): DashboardPersonalization {
  const firstFromFull = profile.fullName.trim().split(/\s+/)[0] ?? "";
  const greetingName = profile.preferredName.trim() || firstFromFull || "Student";
  const fullName = profile.fullName.trim() || greetingName;

  const degDept = compactDegreeDept(profile.degree, profile.department);
  const academicParts = [profile.year.trim(), degDept].filter(Boolean);
  const academicSummary = academicParts.join(" · ") || profile.education || "Student";
  const institutionSummary = profile.university.trim() || "University not set yet";

  const careerTracks = profile.careers.length > 0 ? profile.careers : ["Software Development"];
  const primaryTrack = careerTracks[0]!;
  const blueprint = TRACK_BLUEPRINTS[primaryTrack] ?? DEFAULT_BLUEPRINT;

  const mainGoalLabel = profile.mainGoal.trim() || primaryTrack;
  const currentSkills = profile.haveSkills;
  const requestedLearn = profile.learnSkills;

  const missingFromBlueprint = blueprint.skills.filter(
    (s) => !currentSkills.some((c) => c.toLowerCase() === s.toLowerCase()),
  );
  const skillsToDevelop = Array.from(new Set([...requestedLearn, ...missingFromBlueprint])).slice(0, 6);

  const weeklyHours = Math.max(1, (profile.hours || 2) * Math.max(1, profile.days.length || 5));
  const roadmap: RoadmapItem[] = blueprint.roadmap.map((item, idx) => ({
    ...item,
    estimatedHours: Math.max(4, Math.round((weeklyHours * (idx + 1)) / 2)),
  }));

  const hasInternship =
    profile.interned && profile.internships.some((i) => i.company.trim() || i.role.trim());
  const difficulty: SuggestedProject["difficulty"] = hasInternship
    ? "Intermediate"
    : currentSkills.length >= 4
      ? "Intermediate"
      : "Beginner";

  const recommendedProjects: SuggestedProject[] = blueprint.projects.map((p) => ({
    ...p,
    difficulty,
  }));

  const internshipCategories: InternshipCategory[] = careerTracks.slice(0, 3).map((track, idx) => {
    const bp = TRACK_BLUEPRINTS[track] ?? DEFAULT_BLUEPRINT;
    return {
      id: `intern-cat-${idx}`,
      role: bp.internshipRole,
      track,
      skillsMatched: currentSkills.filter((s) =>
        bp.skills.some((bs) => bs.toLowerCase() === s.toLowerCase()),
      ),
      isSample: true,
    };
  });

  const sessionDuration = profile.sessionLength || "50 min";
  const baseTime =
    profile.studyTime === "Morning"
      ? "08:30"
      : profile.studyTime === "Afternoon"
        ? "14:00"
        : profile.studyTime === "Late Night"
          ? "21:30"
          : "18:00";

  const subjectActivity = profile.subjects[0]
    ? `Review ${profile.subjects[0]} core concepts`
    : blueprint.activities[0]!;

  const dailyActionPlan: SuggestedActivity[] = [
    { id: 1, title: subjectActivity, time: baseTime, duration: sessionDuration, done: false },
    { id: 2, title: blueprint.activities[1] ?? blueprint.activities[0]!, time: "10:15", duration: sessionDuration, done: false },
    { id: 3, title: profile.milestone.trim() || blueprint.activities[2]!, time: "16:30", duration: sessionDuration, done: false },
  ];

  const achievementsCount = profile.achievements.length || profile.achievementTypes.length;
  const internshipsCount = profile.interned
    ? profile.internships.filter((i) => i.company.trim() || i.role.trim()).length
    : 0;
  const projectsCount = profile.projects.filter((p) => p.selected).length;

  const filledChecks = [
    Boolean(profile.fullName.trim() || profile.preferredName.trim()),
    Boolean(profile.university.trim() || profile.department.trim()),
    profile.careers.length > 0 || Boolean(profile.mainGoal.trim()),
    projectsCount > 0,
    profile.haveSkills.length > 0 || profile.learnSkills.length > 0,
    profile.days.length > 0,
  ];
  const profileCompletionPct = Math.round(
    (filledChecks.filter(Boolean).length / filledChecks.length) * 100,
  );

  return {
    greetingName,
    fullName,
    academicSummary,
    institutionSummary,
    mainGoalLabel,
    careerTracks,
    currentSkills,
    skillsToDevelop,
    roadmap,
    recommendedProjects,
    internshipCategories,
    dailyActionPlan,
    profileCompletionPct,
    achievementsCount,
    internshipsCount,
    projectsCount,
  };
}
