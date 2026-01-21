/**
 * Restaurants API Service
 *
 * Handles all HTTP requests to the restaurants endpoints.
 * This service is responsible only for making API calls and returning responses.
 * No business logic should be included here.
 */

import { Restaurant } from "@/core/types/restaurant";

// API Base URL - In production, this should come from environment variables
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:8081/api";

/**
 * Response type for paginated restaurant list
 */
export interface RestaurantsResponse {
  data: Restaurant[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  filters: {
    search: string;
    category: string;
    sort: string;
  };
}

/**
 * Response type for single restaurant detail
 */
export interface RestaurantDetailResponse extends Restaurant {
  reviews: {
    id: string;
    restaurantId: string;
    userName: string;
    rating: number;
    comment: string;
    date: string;
  }[];
  reviewCount: number;
}

/**
 * Response type for favorite toggle action
 */
export interface FavoriteToggleResponse {
  success: boolean;
  restaurantId: string;
  isFavorite: boolean;
  message: string;
}

/**
 * Response type for favorites list
 */
export interface FavoritesResponse {
  data: Restaurant[];
  count: number;
}

/**
 * Parameters for fetching restaurants list
 */
export interface FetchRestaurantsParams {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  sort?: string;
}

/**
 * Fetches paginated list of restaurants with optional filters
 */
export async function fetchRestaurants(
  params: FetchRestaurantsParams = {},
): Promise<RestaurantsResponse> {
  const { page = 1, pageSize = 10, q = "", category = "", sort = "" } = params;

  const searchParams = new URLSearchParams();
  searchParams.append("page", page.toString());
  searchParams.append("pageSize", pageSize.toString());
  if (q) searchParams.append("q", q);
  if (category) searchParams.append("category", category);
  if (sort) searchParams.append("sort", sort);

  const response = await fetch(
    `${API_BASE_URL}/restaurants?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to fetch restaurants");
  }

  return response.json();
}

/**
 * Fetches detailed information for a single restaurant by ID
 */
export async function fetchRestaurantById(
  id: string,
): Promise<RestaurantDetailResponse> {
  const response = await fetch(`${API_BASE_URL}/restaurants/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Restaurant not found");
    }
    const error = await response.json();
    throw new Error(error.message || "Failed to fetch restaurant details");
  }

  return response.json();
}

/**
 * Toggles favorite status for a restaurant
 */
export async function toggleRestaurantFavorite(
  id: string,
): Promise<FavoriteToggleResponse> {
  const response = await fetch(`${API_BASE_URL}/favorites/${id}`, {
    method: "POST",
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Restaurant not found");
    }
    const error = await response.json();
    throw new Error(error.message || "Failed to toggle favorite status");
  }

  return response.json();
}

/**
 * Fetches all favorite restaurants
 */
export async function fetchFavorites(): Promise<FavoritesResponse> {
  const response = await fetch(`${API_BASE_URL}/favorites`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to fetch favorites");
  }

  return response.json();
}
