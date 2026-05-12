import { create } from "zustand";
import { persist } from "zustand/middleware";

const ADMIN_EMAIL = "admin@studio.com";
const ADMIN_PASSWORD = "admin123";
const ADMIN_NAME = "Studio Admin";

interface AuthUser {
  email: string;
  name: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoggingIn: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      isLoggingIn: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoggingIn: true, error: null });
        // Simulate async auth check
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (
          email.trim().toLowerCase() === ADMIN_EMAIL &&
          password === ADMIN_PASSWORD
        ) {
          set({
            isAuthenticated: true,
            user: { email: ADMIN_EMAIL, name: ADMIN_NAME },
            isLoggingIn: false,
            error: null,
          });
          return true;
        }
        set({
          isLoggingIn: false,
          error: "Invalid email or password",
          isAuthenticated: false,
          user: null,
        });
        return false;
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, error: null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "studio_auth",
      // Only persist auth status and user — not transient state
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    },
  ),
);

export function useAuth() {
  return useAuthStore();
}
