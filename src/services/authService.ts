import { api } from "./api";
import { useAuthStore } from "@/stores/authStore";
import type { AuthUser } from "@/types/student";

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export const authService = {
  async register(payload: { full_name?: string; email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/register", {
      full_name: payload.full_name || payload.email.split("@")[0] || "Student",
      email: payload.email,
      password: payload.password,
    });
    useAuthStore.getState().setSession(data.access_token, data.user);
    return data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/login", payload);
    useAuthStore.getState().setSession(data.access_token, data.user);
    return data;
  },

  async refresh(): Promise<string | null> {
    try {
      const { data } = await api.post<{ access_token: string }>("/auth/refresh");
      useAuthStore.getState().setAccessToken(data.access_token);
      return data.access_token;
    } catch {
      return null;
    }
  },

  async me(): Promise<AuthUser | null> {
    try {
      const { data } = await api.get<AuthUser>("/auth/me");
      useAuthStore.getState().setUser(data);
      return data;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore if offline
    } finally {
      useAuthStore.getState().clearSession();
    }
  },
};
