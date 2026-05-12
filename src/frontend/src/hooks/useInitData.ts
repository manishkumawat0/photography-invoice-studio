import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

/**
 * Pre-fetches all core data on app mount, hydrating the React Query cache.
 * Data is stored in Zustand stores with localStorage persistence.
 * Returns empty arrays when not yet populated — stores handle persistence.
 */
export function useInitData() {
  const { isAuthenticated } = useAuth();

  const invoices = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      // Data is managed by Zustand + localStorage persistence
      return [] as unknown[];
    },
    enabled: isAuthenticated,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  const clients = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      return [] as unknown[];
    },
    enabled: isAuthenticated,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  const services = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      return [] as unknown[];
    },
    enabled: isAuthenticated,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  const team = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      return [] as unknown[];
    },
    enabled: isAuthenticated,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  return {
    isLoading: false,
    isError: false,
    invoices,
    clients,
    services,
    team,
  };
}
