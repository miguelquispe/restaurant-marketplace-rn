/**
 * RestaurantsFeedScreen
 *
 * Main screen for displaying the restaurant feed with infinite scroll.
 *
 * Features:
 * - Infinite scroll pagination using optimized FlatList
 * - Pull to refresh
 * - Search and filter support
 * - Loading, error, and empty states
 * - Navigation to restaurant detail
 * - Performance optimizations (memo, callbacks, virtualization)
 */

import type { Restaurant } from "@/core/types/restaurant";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RestaurantCard } from "../components";
import { useRestaurants, useToggleFavorite } from "../hooks";

// Memoized card component for better performance
const MemoizedRestaurantCard = memo(RestaurantCard);

export default function RestaurantsFeedScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("");

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useRestaurants({
    q: searchQuery,
    category: selectedCategory,
    sort: sortBy,
  });

  const toggleFavorite = useToggleFavorite();

  // Flatten paginated data
  const restaurants = data?.pages.flatMap((page) => page.data) ?? [];

  // Memoized callbacks for performance
  const handleRestaurantPress = useCallback(
    (id: string) => {
      router.push(`/restaurant/${id}`);
    },
    [router],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      toggleFavorite.mutate(id);
    },
    [toggleFavorite],
  );

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Memoized keyExtractor
  const keyExtractor = useCallback((item: Restaurant) => item.id, []);

  // Memoized renderItem
  const renderItem = useCallback(
    ({ item }: { item: Restaurant }) => (
      <MemoizedRestaurantCard
        restaurant={item}
        onPress={() => handleRestaurantPress(item.id)}
        onToggleFavorite={() => handleToggleFavorite(item.id)}
      />
    ),
    [handleRestaurantPress, handleToggleFavorite],
  );
  // Memoized list footer component (loading more indicator)
  const ListFooterComponent = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#FF6B35" />
        <Text style={styles.footerLoaderText}>Cargando más...</Text>
      </View>
    );
  }, [isFetchingNextPage]);

  // Memoized refresh control
  const refreshControlComponent = useMemo(
    () => (
      <RefreshControl
        refreshing={isRefetching}
        onRefresh={refetch}
        tintColor="#FF6B35"
        colors={["#FF6B35"]}
      />
    ),
    [isRefetching, refetch],
  );

  // Loading state (first load)
  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Cargando restaurantes...</Text>
      </View>
    );
  }

  // Error state
  if (isError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Error al cargar restaurantes</Text>
        <Text style={styles.errorMessage}>
          {error instanceof Error
            ? error.message
            : "Por favor, intenta nuevamente"}
        </Text>
        <Pressable style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  // Empty state
  if (restaurants.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyIcon}>🍽️</Text>
        <Text style={styles.emptyTitle}>No hay restaurantes</Text>
        <Text style={styles.emptyMessage}>
          {searchQuery || selectedCategory
            ? "No se encontraron resultados con los filtros seleccionados"
            : "Aún no hay restaurantes disponibles"}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={restaurants}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={ListFooterComponent}
        refreshControl={refreshControlComponent}
        contentContainerStyle={styles.listContent}
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
        // Improve scrolling performance
        getItemLayout={(data, index) => ({
          length: 360, // Estimated item height (card height)
          offset: 360 * index,
          index,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    backgroundColor: "#F8F9FA",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#8E8E93",
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 8,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: "#FF6B35",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyMessage: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    lineHeight: 20,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
  footerLoaderText: {
    marginTop: 8,
    fontSize: 14,
    color: "#8E8E93",
  },
});
