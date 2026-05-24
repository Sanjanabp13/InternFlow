import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AppUser {
  id: number;
  name: string;
  email: string;
  role: "referrer" | "hr" | "mentor";
  employee_id?: string;
  department?: string;
  grade?: string;
  mobile?: string;
}

interface AuthState {
  token: string | null;
  user: AppUser | null;
  login: (token: string, user: AppUser) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: "internflow-auth" }
  )
);
