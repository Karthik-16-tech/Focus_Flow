import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialData, type Data } from "@/components/onboarding/steps";
import type { OnboardingProgress } from "@/types/student";

interface StudentState {
  profile: Data;
  currentStep: number;
  completedSteps: number[];
  onboardingCompleted: boolean;
  updateProfile: (patch: Partial<Data>) => void;
  updateStage: (stepIndex: number, patch: Partial<Data>) => void;
  setCurrentStep: (stepIndex: number) => void;
  completeOnboarding: () => void;
  hydrateFromBackend: (profilePatch: Partial<Data>, progress?: OnboardingProgress) => void;
  resetProfile: () => void;
}

export const useStudentStore = create<StudentState>()(
  persist(
    (set) => ({
      profile: initialData,
      currentStep: 0,
      completedSteps: [],
      onboardingCompleted: false,

      updateProfile: (patch) =>
        set((state) => ({
          profile: { ...state.profile, ...patch },
        })),

      updateStage: (stepIndex, patch) =>
        set((state) => {
          const stepNum = stepIndex + 1;
          const completedSteps = state.completedSteps.includes(stepNum)
            ? state.completedSteps
            : [...state.completedSteps, stepNum].sort((a, b) => a - b);
          return {
            profile: { ...state.profile, ...patch },
            currentStep: stepIndex,
            completedSteps,
          };
        }),

      setCurrentStep: (stepIndex) => set({ currentStep: Math.max(0, Math.min(7, stepIndex)) }),

      completeOnboarding: () => {
        try {
          localStorage.setItem("focusflow_onboarding_done", "true");
        } catch {
          // ignore storage errors
        }
        set({ onboardingCompleted: true, completedSteps: [1, 2, 3, 4, 5, 6, 7, 8] });
      },

      hydrateFromBackend: (profilePatch, progress) =>
        set((state) => ({
          profile: { ...state.profile, ...profilePatch },
          currentStep: progress ? Math.max(0, (progress.current_step || 1) - 1) : state.currentStep,
          completedSteps: progress?.completed_steps ?? state.completedSteps,
          onboardingCompleted: Boolean(progress?.completed_at) || state.onboardingCompleted,
        })),

      resetProfile: () => {
        try {
          localStorage.removeItem("focusflow_onboarding_done");
          localStorage.removeItem("focusflow-onboarding");
        } catch {
          // ignore storage errors
        }
        set({
          profile: initialData,
          currentStep: 0,
          completedSteps: [],
          onboardingCompleted: false,
        });
      },
    }),
    {
      name: "focusflow-student-profile",
      // Exclude ephemeral object URLs for photo if needed, or keep clean serializable fields
      partialize: (state) => ({
        profile: { ...state.profile, photo: state.profile.photo.startsWith("blob:") ? "" : state.profile.photo },
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
        onboardingCompleted: state.onboardingCompleted,
      }),
    },
  ),
);
