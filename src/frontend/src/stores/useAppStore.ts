import type { Notification } from "@/backend";
import { create } from "zustand";
import type { AppRole } from "../types";

interface AppUser {
  principal: string;
  role: AppRole;
}

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (notifications: Notification[]) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>()((set, get) => ({
  sidebarOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    }),
  theme: "light",
  toggleTheme: () => {
    const next = get().theme === "light" ? "dark" : "light";
    set({ theme: next });
    document.documentElement.classList.toggle("dark", next === "dark");
  },
}));

/**
 * Returns notification management helper.
 * Notifications are managed locally via Zustand store.
 */
export function useFetchNotifications() {
  // setNotifications available for external callers if needed

  async function fetchNotifications() {
    // Notifications managed locally — no backend call needed
    return;
  }

  return { fetchNotifications, isFetching: false };
}
