/**
 * useRestaurantDetail Hook
 *
 * Query hook for fetching detailed information of a single restaurant.
 *
 * Features:
 * - 10 minutes staleTime (detail changes less frequently)
 * - Exponential backoff retries
 * - Error handling with specific 404 detection
 */

import { useQuery } from "@tanstack/react-query";
import { fetchRestaurantById } from "../services";

export function useRestaurantDetail(id: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ["restaurant", id],
    queryFn: () => fetchRestaurantById(id),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes (formerly cacheTime)
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors (not found, bad request, etc.)
      if (error instanceof Error && error.message.includes("not found")) {
        return false;
      }
      // Retry up to 3 times for network/server errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 30000);
    },
    enabled: enabled && !!id,
  });
}
