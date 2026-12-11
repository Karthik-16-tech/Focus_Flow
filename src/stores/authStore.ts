import { create } from "zustand";
import type { AuthUser } from "@/types/student";

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  setAccessToken: (accessToken: string | null) => void;
  setUser: (user: AuthUser | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,
  setSession: (accessToken, user) =>
    set({ accessToken, user, isAuthenticated: Boolean(accessToken && user) }),
  setAccessToken: (accessToken) =>
    set((s) => ({ accessToken, isAuthenticated: Boolean(accessToken && s.user) })),
  setUser: (user) =>
    set((s) => ({ user, isAuthenticated: Boolean(s.accessToken && user) })),
  clearSession: () => set({ accessToken: null, user: null, isAuthenticated: false }),
}));
