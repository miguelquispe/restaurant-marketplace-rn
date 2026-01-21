import categoriesData from "../../core/data/categories.json";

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
    return new Response(
      JSON.stringify({
        data: categoriesData,
        count: categoriesData.length,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=3600", // Cache for 1 hour
        },
      },
    );
  } catch (error) {
    console.error("Error fetching categories:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to fetch categories",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
