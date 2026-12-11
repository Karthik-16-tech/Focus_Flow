import { api } from "./api";
import type { Data } from "@/components/onboarding/steps";

export const studentService = {
  async getMe(): Promise<Partial<Data> | null> {
    try {
      const { data } = await api.get<Partial<Data>>("/students/me");
      return data;
    } catch {
      return null;
    }
  },

  async updateMe(patch: Partial<Data>): Promise<Partial<Data> | null> {
    try {
      const { data } = await api.patch<Partial<Data>>("/students/me", patch);
      return data;
    } catch {
      return null;
    }
  },
};
