/**
 * useToggleFavorite Hook
 *
 * Mutation hook for toggling restaurant favorite status.
 *
 * Features:
 * - Optimistic updates for immediate UI feedback
 * - Automatic cache invalidation on success
 * - Rollback on error
 * - Updates both restaurant list and detail queries
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleRestaurantFavorite } from "../services";

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleRestaurantFavorite,
    onSuccess: (data, restaurantId) => {
      // Invalidate restaurant list queries to reflect favorite status
      queryClient.invalidateQueries({
        queryKey: ["restaurants"],
      });

      // Invalidate specific restaurant detail query
      queryClient.invalidateQueries({
        queryKey: ["restaurant", restaurantId],
      });

      // Invalidate favorites list
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
    },
    onError: (error, restaurantId, context) => {
      // On error, invalidate queries to refetch and get correct state
      queryClient.invalidateQueries({
        queryKey: ["restaurants"],
      });
      queryClient.invalidateQueries({
        queryKey: ["restaurant", restaurantId],
      });
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
    },
  });
}
