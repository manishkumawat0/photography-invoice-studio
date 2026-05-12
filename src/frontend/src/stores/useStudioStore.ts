import type { StudioProfile } from "@/backend";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface StudioState {
  studioProfile: StudioProfile | null;
  isSetupComplete: boolean;
  isHydrated: boolean;
  setProfile: (profile: StudioProfile | null) => void;
  setHydrated: (value: boolean) => void;
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set) => ({
      studioProfile: null,
      isSetupComplete: false,
      isHydrated: false,
      setProfile: (profile) =>
        set({ studioProfile: profile, isSetupComplete: profile !== null }),
      setHydrated: (value) => set({ isHydrated: value }),
    }),
    {
      name: "photography-studio-profile",
      onRehydrateStorage: () => (state) => {
        if (state) state.setHydrated(true);
      },
    },
  ),
);

/**
 * Hook: fetches studio profile from backend and syncs into the store.
 * Call this once near the root of the authenticated app.
 */
/**
 * Returns studio profile management helpers.
 * Profile is persisted to localStorage via Zustand persist middleware.
 */
export function useFetchStudioProfile() {
  // setProfile available for external callers if needed

  async function fetchProfile() {
    // Profile is loaded from localStorage via Zustand persist — no backend call needed
    return;
  }

  return { fetchProfile, isFetching: false };
}
