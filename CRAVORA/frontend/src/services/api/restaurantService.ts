import type { ApiResponse, PaginatedResult, Restaurant, RestaurantCategory } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Public restaurant browsing, filtering, restaurant owner profile, and admin approval endpoints.
 */

export interface ListRestaurantsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: 'featured' | 'rating' | 'delivery_time' | 'delivery_fee';
  isActive?: boolean;
  isApproved?: boolean;
}

export interface UpdateRestaurantProfilePayload {
  name: string;
  description?: string;
  phone: string;
  email?: string;
  openingTime: string;
  closingTime: string;
  isActive: boolean;
}

export const restaurantService = {
  async listRestaurants(
    params?: ListRestaurantsParams
  ): Promise<ApiResponse<PaginatedResult<Restaurant>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Restaurant>>>('/restaurants', {
      params,
    });
    return data;
  },

  async getRestaurantBySlug(slug: string): Promise<ApiResponse<Restaurant>> {
    const { data } = await apiClient.get<ApiResponse<Restaurant>>(`/restaurants/${slug}`);
    return data;
  },

  async listRestaurantCategories(): Promise<ApiResponse<RestaurantCategory[]>> {
    const { data } =
      await apiClient.get<ApiResponse<RestaurantCategory[]>>('/restaurants/categories');
    return data;
  },

  async getOwnerRestaurant(): Promise<ApiResponse<Restaurant>> {
    const { data } = await apiClient.get<ApiResponse<Restaurant>>('/restaurants/me');
    return data;
  },

  async updateOwnerRestaurant(
    payload: UpdateRestaurantProfilePayload
  ): Promise<ApiResponse<Restaurant>> {
    const { data } = await apiClient.patch<ApiResponse<Restaurant>>('/restaurants/me', payload);
    return data;
  },

  async updateApprovalStatus(
    restaurantId: string,
    isApproved: boolean
  ): Promise<ApiResponse<Restaurant>> {
    const { data } = await apiClient.patch<ApiResponse<Restaurant>>(
      `/restaurants/${restaurantId}/approval`,
      { isApproved }
    );
    return data;
  },
};
