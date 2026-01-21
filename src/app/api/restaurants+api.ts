import restaurantsData from "../../core/data/restaurants.json";

// In-memory storage for favorites
const favorites = new Set<string>();

// Helper: Simulate random latency (200-800ms)
const simulateLatency = () => {
  const delay = Math.floor(Math.random() * 600) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
};

// Helper: Simulate random errors (10-15% chance)
const shouldSimulateError = () => {
  const errorRate = Math.random();
  return errorRate < 0.125; // 12.5% error rate (middle of 10-15%)
};

export async function GET(request: Request) {
  // Simulate network latency
  await simulateLatency();

  // Simulate random errors
  if (shouldSimulateError()) {
    return new Response(
      JSON.stringify({
        error: "Service temporarily unavailable",
        message: "Please try again later",
      }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const pageSize = parseInt(url.searchParams.get("pageSize") || "10", 10);
    const q = url.searchParams.get("q") || "";
    const category = url.searchParams.get("category") || "";
    const sort = url.searchParams.get("sort") || "";

    // Validate pagination parameters
    if (page < 1 || pageSize < 1 || pageSize > 50) {
      return new Response(
        JSON.stringify({
          error: "Invalid pagination parameters",
          message: "Page must be >= 1 and pageSize must be between 1 and 50",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    let filteredRestaurants = [...restaurantsData];

    // Apply search filter (búsqueda por título, descripción o ubicación)
    if (q) {
      const searchTerm = q.toLowerCase();
      filteredRestaurants = filteredRestaurants.filter(
        (restaurant) =>
          restaurant.title.toLowerCase().includes(searchTerm) ||
          restaurant.description.toLowerCase().includes(searchTerm) ||
          restaurant.location.toLowerCase().includes(searchTerm) ||
          restaurant.category.toLowerCase().includes(searchTerm),
      );
    }

    // Apply category filter
    if (category) {
      filteredRestaurants = filteredRestaurants.filter(
        (restaurant) => restaurant.category === category,
      );
    }

    // Apply sorting
    switch (sort) {
      case "rating-desc":
        filteredRestaurants.sort((a, b) => b.rating - a.rating);
        break;
      case "rating-asc":
        filteredRestaurants.sort((a, b) => a.rating - b.rating);
        break;
      case "reviews-desc":
        filteredRestaurants.sort((a, b) => b.reviews - a.reviews);
        break;
      case "reviews-asc":
        filteredRestaurants.sort((a, b) => a.reviews - b.reviews);
        break;
      case "name-asc":
        filteredRestaurants.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "name-desc":
        filteredRestaurants.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        // Default: mantener orden original o por rating descendente
        filteredRestaurants.sort((a, b) => b.rating - a.rating);
    }

    // Add favorite status to each restaurant
    const restaurantsWithFavorites = filteredRestaurants.map((restaurant) => ({
      ...restaurant,
      isFavorite: favorites.has(restaurant.id),
    }));

    // Calculate pagination
    const totalItems = restaurantsWithFavorites.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedRestaurants = restaurantsWithFavorites.slice(
      startIndex,
      endIndex,
    );

    // Build response with pagination metadata
    const response = {
      data: paginatedRestaurants,
      pagination: {
        currentPage: page,
        pageSize,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      filters: {
        search: q,
        category,
        sort,
      },
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300", // Cache for 5 minutes
      },
    });
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to fetch restaurants",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
