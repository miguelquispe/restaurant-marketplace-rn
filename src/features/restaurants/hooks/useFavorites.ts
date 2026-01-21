/**
 * useFavorites Hook
 *
 * Query hook for fetching user's favorite restaurants.
 *
 * Features:
 * - No cache (always fresh for favorite state)
 * - Exponential backoff retries
 * - Auto-refresh on focus
 */

import { useQuery } from "@tanstack/react-query";
import { fetchFavorites } from "../services";

export function useFavorites(enabled: boolean = true) {
  return useQuery({
    queryKey: ["favorites"],
    queryFn: fetchFavorites,
    staleTime: 0, // Always fetch fresh data for favorites
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    retry: (failureCount, error) => {
      // Retry up to 3 times
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 30000);
    },
    refetchOnWindowFocus: true, // Refetch when user returns to app
    enabled,
  });
}
