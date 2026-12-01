import type { ApiResponse, FoodCategory, MenuItem } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Food categories and restaurant menu item management endpoints.
 */

export interface ListMenuItemsParams {
  restaurantId?: string;
  categoryId?: string;
  search?: string;
  isAvailable?: boolean;
}

export interface UpsertMenuItemPayload {
  name: string;
  description?: string;
  categoryId: string;
  price: number;
  preparationTime: number;
  isAvailable: boolean;
  image?: string;
}

export interface UpsertFoodCategoryPayload {
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
}

export const menuService = {
  async listFoodCategories(): Promise<ApiResponse<FoodCategory[]>> {
    const { data } = await apiClient.get<ApiResponse<FoodCategory[]>>('/categories/food');
    return data;
  },

  async createFoodCategory(
    payload: UpsertFoodCategoryPayload
  ): Promise<ApiResponse<FoodCategory>> {
    const { data } = await apiClient.post<ApiResponse<FoodCategory>>('/categories/food', payload);
    return data;
  },

  async updateFoodCategory(
    categoryId: string,
    payload: Partial<UpsertFoodCategoryPayload>
  ): Promise<ApiResponse<FoodCategory>> {
    const { data } = await apiClient.patch<ApiResponse<FoodCategory>>(
      `/categories/food/${categoryId}`,
      payload
    );
    return data;
  },

  async listMenuItems(params?: ListMenuItemsParams): Promise<ApiResponse<MenuItem[]>> {
    const { data } = await apiClient.get<ApiResponse<MenuItem[]>>('/menu-items', { params });
    return data;
  },

  async listPopularDishes(limit = 8): Promise<ApiResponse<MenuItem[]>> {
    const { data } = await apiClient.get<ApiResponse<MenuItem[]>>('/menu-items/popular', {
      params: { limit },
    });
    return data;
  },

  async createMenuItem(payload: UpsertMenuItemPayload): Promise<ApiResponse<MenuItem>> {
    const { data } = await apiClient.post<ApiResponse<MenuItem>>('/menu-items', payload);
    return data;
  },

  async updateMenuItem(
    menuItemId: string,
    payload: Partial<UpsertMenuItemPayload>
  ): Promise<ApiResponse<MenuItem>> {
    const { data } = await apiClient.patch<ApiResponse<MenuItem>>(
      `/menu-items/${menuItemId}`,
      payload
    );
    return data;
  },

  async deleteMenuItem(menuItemId: string): Promise<ApiResponse<{ deleted: boolean }>> {
    const { data } = await apiClient.delete<ApiResponse<{ deleted: boolean }>>(
      `/menu-items/${menuItemId}`
    );
    return data;
  },
};
