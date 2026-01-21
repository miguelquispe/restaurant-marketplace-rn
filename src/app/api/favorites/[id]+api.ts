import restaurantsData from "@/core/data/restaurants.json";

// In-memory storage for favorites (shared across API routes)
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

export async function POST(request: Request, { id }: { id: string }) {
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
    // Validate that restaurant exists
    const restaurant = restaurantsData.find((r) => r.id === id);

    if (!restaurant) {
      return new Response(
        JSON.stringify({
          error: "Not found",
          message: `Restaurant with id '${id}' not found`,
        }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Toggle favorite status
    const isFavorite = favorites.has(id);

    if (isFavorite) {
      favorites.delete(id);
    } else {
      favorites.add(id);
    }

    const newStatus = !isFavorite;

    return new Response(
      JSON.stringify({
        success: true,
        restaurantId: id,
        isFavorite: newStatus,
        message: newStatus
          ? `${restaurant.title} added to favorites`
          : `${restaurant.title} removed from favorites`,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store", // Don't cache favorite toggles
        },
      },
    );
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to toggle favorite status",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

// GET endpoint to retrieve all favorites
export async function GET() {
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
    const favoriteRestaurants = restaurantsData
      .filter((restaurant) => favorites.has(restaurant.id))
      .map((restaurant) => ({
        ...restaurant,
        isFavorite: true,
      }));

    return new Response(
      JSON.stringify({
        data: favoriteRestaurants,
        count: favoriteRestaurants.length,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to fetch favorites",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
