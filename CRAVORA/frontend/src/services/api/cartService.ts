import type { ApiResponse, Cart } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Single-restaurant active cart endpoints matching Stage 2 Cart & CartItem constraints.
 */

export interface AddCartItemPayload {
  menuItemId: string;
  quantity: number;
  replaceExistingCart?: boolean;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export const cartService = {
  async getCart(): Promise<ApiResponse<Cart>> {
    const { data } = await apiClient.get<ApiResponse<Cart>>('/cart');
    return data;
  },

  async addItem(payload: AddCartItemPayload): Promise<ApiResponse<Cart>> {
    const { data } = await apiClient.post<ApiResponse<Cart>>('/cart/items', payload);
    return data;
  },

  async updateItemQuantity(
    cartItemId: string,
    payload: UpdateCartItemPayload
  ): Promise<ApiResponse<Cart>> {
    const { data } = await apiClient.patch<ApiResponse<Cart>>(
      `/cart/items/${cartItemId}`,
      payload
    );
    return data;
  },

  async removeItem(cartItemId: string): Promise<ApiResponse<Cart>> {
    const { data } = await apiClient.delete<ApiResponse<Cart>>(`/cart/items/${cartItemId}`);
    return data;
  },

  async clearCart(): Promise<ApiResponse<Cart>> {
    const { data } = await apiClient.delete<ApiResponse<Cart>>('/cart');
    return data;
  },
};
