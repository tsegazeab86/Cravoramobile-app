import type { ApiResponse, Order, OrderStatus, PaginatedResult, PaymentMethod } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Customer checkout, order history, restaurant order fulfillment, and admin order oversight.
 */

export interface CreateOrderPayload {
  deliveryAddress: {
    country: string;
    city: string;
    region?: string;
    street: string;
    instructions?: string;
  };
  paymentMethod: PaymentMethod;
  customerNote?: string;
  items?: Array<{
    menuItemId: string;
    quantity: number;
  }>;
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
}

export const orderService = {
  async createOrder(payload: CreateOrderPayload): Promise<ApiResponse<Order>> {
    const { data } = await apiClient.post<ApiResponse<Order>>('/orders', payload);
    return data;
  },

  async listCustomerOrders(
    params?: ListOrdersParams
  ): Promise<ApiResponse<PaginatedResult<Order>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Order>>>('/orders/my', {
      params,
    });
    return data;
  },

  async listRestaurantOrders(
    params?: ListOrdersParams
  ): Promise<ApiResponse<PaginatedResult<Order>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Order>>>(
      '/orders/restaurant',
      { params }
    );
    return data;
  },

  async listAllOrders(params?: ListOrdersParams): Promise<ApiResponse<PaginatedResult<Order>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Order>>>('/orders', {
      params,
    });
    return data;
  },

  async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    const { data } = await apiClient.get<ApiResponse<Order>>(`/orders/${orderId}`);
    return data;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    note?: string
  ): Promise<ApiResponse<Order>> {
    const { data } = await apiClient.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, {
      status,
      note,
    });
    return data;
  },
};
