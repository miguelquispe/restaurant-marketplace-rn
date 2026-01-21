import restaurantsData from "../../../core/data/restaurants.json";
import reviewsData from "../../../core/data/reviews.json";

// In-memory storage for favorites (shared with restaurants+api.ts)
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

export async function GET(request: Request, { id }: { id: string }) {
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
    // Find restaurant by id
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

    // Get reviews for this restaurant
    const restaurantReviews = reviewsData.filter(
      (review) => review.restaurantId === id,
    );

    // Add favorite status and reviews
    const restaurantWithDetails = {
      ...restaurant,
      isFavorite: favorites.has(id),
      reviewsList: restaurantReviews,
    };

    return new Response(JSON.stringify(restaurantWithDetails), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=600", // Cache for 10 minutes
      },
    });
  } catch (error) {
    console.error("Error fetching restaurant:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to fetch restaurant details",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
