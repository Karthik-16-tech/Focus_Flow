import { describe, expect, it } from "vitest";
import { initialData } from "../components/onboarding/steps";
import { generatePersonalization } from "../utils/personalizationEngine";
import { useStudentStore } from "../stores/studentStore";

describe("personalizationEngine & useStudentStore", () => {
  it("personalizes dashboard data for UI/UX Design, Data Science, and AI profiles", () => {
    const uiux = generatePersonalization({
      ...initialData,
      fullName: "Meera Nair",
      preferredName: "Meera",
      year: "2nd Year",
      degree: "B.Des",
      department: "Design",
      careers: ["UI/UX Design"],
      mainGoal: "UI/UX Design",
      haveSkills: ["Figma"],
      learnSkills: ["Design Systems", "Prototyping"],
      achievements: ["Designathon Winner"],
      projects: [{ name: "Campus App", desc: "UX redesign", tech: ["Figma"], link: "", selected: true }],
    });

    expect(uiux.greetingName).toBe("Meera");
    expect(uiux.academicSummary).toContain("2nd Year");
    expect(uiux.mainGoalLabel).toBe("UI/UX Design");
    expect(uiux.skillsToDevelop).toContain("Design Systems");
    expect(uiux.achievementsCount).toBe(1);
    expect(uiux.projectsCount).toBe(1);

    const ds = generatePersonalization({
      ...initialData,
      fullName: "Rohan Verma",
      careers: ["Data Science"],
      mainGoal: "Data Science",
      learnSkills: ["SQL", "Pandas"],
    });
    expect(ds.greetingName).toBe("Rohan");
    expect(ds.roadmap.length).toBeGreaterThan(0);

    const ai = generatePersonalization({
      ...initialData,
      fullName: "Aisha Khan",
      careers: ["Artificial Intelligence"],
      mainGoal: "Artificial Intelligence",
      subjects: ["Deep Learning"],
    });
    expect(ai.greetingName).toBe("Aisha");
    expect(ai.dailyActionPlan.some((a) => a.title.includes("Deep Learning"))).toBe(true);
  });

  it("updates stages and completes onboarding in useStudentStore without losing prior steps", () => {
    useStudentStore.getState().resetProfile();
    useStudentStore.getState().updateStage(0, { fullName: "Karthik Palla", preferredName: "Karthik" });
    useStudentStore.getState().updateStage(1, { degree: "B.Tech", department: "CSE", year: "3rd Year" });
    useStudentStore.getState().completeOnboarding();

    const state = useStudentStore.getState();
    expect(state.profile.preferredName).toBe("Karthik");
    expect(state.profile.department).toBe("CSE");
    expect(state.onboardingCompleted).toBe(true);
    expect(state.completedSteps).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
