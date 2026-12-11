import { api } from "./api";
import type { DashboardPersonalization } from "@/types/student";

export const dashboardService = {
  async getOverview(): Promise<DashboardPersonalization | null> {
    try {
      const { data } = await api.get<DashboardPersonalization>("/dashboard/overview");
      return data;
    } catch {
      return null;
    }
  },

  async getRecommendations(): Promise<Partial<DashboardPersonalization> | null> {
    try {
      const { data } = await api.get<Partial<DashboardPersonalization>>("/dashboard/recommendations");
      return data;
    } catch {
      return null;
    }
  },

  async getLearningRoadmap(): Promise<DashboardPersonalization["roadmap"] | null> {
    try {
      const { data } = await api.get<DashboardPersonalization["roadmap"]>("/dashboard/learning-roadmap");
      return data;
    } catch {
      return null;
    }
  },
};
