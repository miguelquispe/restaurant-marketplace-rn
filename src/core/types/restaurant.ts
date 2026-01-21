export interface Review {
  id: string;
  restaurantId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Restaurant {
  id: string;
  title: string;
  rating: number;
  reviews: number;
  category: string;
  location: string;
  image: string;
  shortDescription: string;
  description: string;
  isFavorite?: boolean;
  reviewsList?: Review[];
}
