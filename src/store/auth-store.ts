import { create } from "zustand";
import { User } from "../types/api";
import { authService } from "../services/auth-service";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  initialize: () => {
    const user = authService.getCurrentUser();
    const token = authService.getToken();
    if (user && token) {
      set({ user, isAuthenticated: true });
    }
  },

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    localStorage.setItem("authToken", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));
    set({ user: response.user, isAuthenticated: true });
  },

  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false });
  },
}));
