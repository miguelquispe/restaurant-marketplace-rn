/**
 * useRestaurants Hook
 *
 * Infinite query hook for fetching paginated restaurant list.
 * Implements pagination strategy with filters and sorting.
 *
 * Features:
 * - Infinite scroll pagination
 * - Search, category filter, and sorting
 * - 5 minutes staleTime for feed stability
 * - Exponential backoff retries
 * - Error handling
 */

import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchRestaurants } from "../services";

interface UseRestaurantsOptions {
  q?: string;
  category?: string;
  sort?: string;
  pageSize?: number;
  enabled?: boolean;
}

export function useRestaurants(options: UseRestaurantsOptions = {}) {
  const {
    q = "",
    category = "",
    sort = "",
    pageSize = 3,
    enabled = true,
  } = options;

  return useInfiniteQuery({
    queryKey: ["restaurants", { q, category, sort }],
    queryFn: ({ pageParam = 1 }) =>
      fetchRestaurants({
        page: pageParam,
        pageSize,
        q,
        category,
        sort,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasNextPage) {
        return lastPage.pagination.currentPage + 1;
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors
      if (error instanceof Error && error.message.includes("404")) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 30000);
    },
    enabled,
  });
}
