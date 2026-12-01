import type { ApiResponse, PaginatedResult, Review } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Verified order-scoped restaurant reviews endpoints.
 */

export interface CreateReviewPayload {
  orderId: string;
  rating: number;
  comment?: string;
}

export const reviewService = {
  async listRestaurantReviews(
    restaurantId: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<PaginatedResult<Review>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Review>>>(
      `/restaurants/${restaurantId}/reviews`,
      { params }
    );
    return data;
  },

  async listCustomerReviews(): Promise<ApiResponse<Review[]>> {
    const { data } = await apiClient.get<ApiResponse<Review[]>>('/reviews/my');
    return data;
  },

  async createReview(payload: CreateReviewPayload): Promise<ApiResponse<Review>> {
    const { data } = await apiClient.post<ApiResponse<Review>>('/reviews', payload);
    return data;
  },
};
