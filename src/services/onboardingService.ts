import { api } from "./api";
import type { Data } from "@/components/onboarding/steps";
import type { OnboardingProgress } from "@/types/student";

export function extractStepPayload(stepNumber: number, data: Data): Record<string, unknown> {
  switch (stepNumber) {
    case 1:
      return {
        fullName: data.fullName,
        preferredName: data.preferredName,
        education: data.education,
        language: data.language,
        timezone: data.timezone,
      };
    case 2:
      return {
        university: data.university,
        degree: data.degree,
        department: data.department,
        year: data.year,
        semester: data.semester,
        cgpa: data.cgpa,
        targetCgpa: data.targetCgpa,
        subjects: data.subjects,
      };
    case 3:
      return {
        careers: data.careers,
        mainGoal: data.mainGoal,
        milestone: data.milestone,
        haveSkills: data.haveSkills,
        learnSkills: data.learnSkills,
      };
    case 4:
      return {
        githubConnected: data.githubConnected,
        projects: data.projects,
      };
    case 5:
      return {
        interned: data.interned,
        internships: data.internships,
      };
    case 6:
      return {
        achievementTypes: data.achievementTypes,
        achievements: data.achievements,
      };
    case 7:
      return {
        studyTime: data.studyTime,
        sessionLength: data.sessionLength,
        hours: data.hours,
        days: data.days,
      };
    case 8:
      return {
        tone: data.tone,
        focusAreas: data.focusAreas,
        nudges: data.nudges,
      };
    default:
      return {};
  }
}

export const onboardingService = {
  async getProgress(): Promise<OnboardingProgress | null> {
    try {
      const { data } = await api.get<OnboardingProgress>("/onboarding/progress");
      return data;
    } catch {
      return null;
    }
  },

  async getResponses(): Promise<Record<string, unknown> | null> {
    try {
      const { data } = await api.get<{ merged: Record<string, unknown> }>("/onboarding/responses");
      return data.merged ?? null;
    } catch {
      return null;
    }
  },

  async saveStep(stepNumber: number, fullData: Data): Promise<OnboardingProgress | null> {
    const response_data = extractStepPayload(stepNumber, fullData);
    const { data } = await api.put<OnboardingProgress>(`/onboarding/steps/${stepNumber}`, {
      response_data,
      is_completed: true,
    });
    return data;
  },

  async complete(): Promise<{ onboarding_completed: boolean } | null> {
    const { data } = await api.post<{ onboarding_completed: boolean }>("/onboarding/complete");
    return data;
  },
};
