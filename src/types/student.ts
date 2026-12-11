import type { Data } from "@/components/onboarding/steps";

export type StudentProfile = Data;

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  onboarding_completed: boolean;
}

export interface OnboardingProgress {
  current_step: number;
  completed_steps: number[];
  completion_percentage: number;
  completed_at: string | null;
}

export interface RoadmapItem {
  id: string;
  title: string;
  phase: string;
  focus: string;
  estimatedHours: number;
}

export interface SuggestedProject {
  id: string;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
}

export interface InternshipCategory {
  id: string;
  role: string;
  track: string;
  skillsMatched: string[];
  isSample: true;
}

export interface SuggestedActivity {
  id: number;
  title: string;
  time: string;
  duration: string;
  done: boolean;
}

export interface DashboardPersonalization {
  greetingName: string;
  fullName: string;
  academicSummary: string;
  institutionSummary: string;
  mainGoalLabel: string;
  careerTracks: string[];
  currentSkills: string[];
  skillsToDevelop: string[];
  roadmap: RoadmapItem[];
  recommendedProjects: SuggestedProject[];
  internshipCategories: InternshipCategory[];
  dailyActionPlan: SuggestedActivity[];
  profileCompletionPct: number;
  achievementsCount: number;
  internshipsCount: number;
  projectsCount: number;
}
