import type {
  ApiResponse,
  Delivery,
  DeliveryStatus,
  PaginatedResult,
  RiderAvailabilityStatus,
  RiderProfile,
} from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * Rider delivery assignment, status progression, and availability endpoints.
 */

export interface ListDeliveriesParams {
  page?: number;
  limit?: number;
  status?: DeliveryStatus;
}

export const deliveryService = {
  async listAssignedDeliveries(
    params?: ListDeliveriesParams
  ): Promise<ApiResponse<PaginatedResult<Delivery>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Delivery>>>(
      '/deliveries/assigned',
      { params }
    );
    return data;
  },

  async listDeliveryHistory(
    params?: ListDeliveriesParams
  ): Promise<ApiResponse<PaginatedResult<Delivery>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<Delivery>>>(
      '/deliveries/history',
      { params }
    );
    return data;
  },

  async getDeliveryById(deliveryId: string): Promise<ApiResponse<Delivery>> {
    const { data } = await apiClient.get<ApiResponse<Delivery>>(`/deliveries/${deliveryId}`);
    return data;
  },

  async updateDeliveryStatus(
    deliveryId: string,
    status: DeliveryStatus
  ): Promise<ApiResponse<Delivery>> {
    const { data } = await apiClient.patch<ApiResponse<Delivery>>(
      `/deliveries/${deliveryId}/status`,
      { status }
    );
    return data;
  },

  async getRiderProfile(): Promise<ApiResponse<RiderProfile>> {
    const { data } = await apiClient.get<ApiResponse<RiderProfile>>('/riders/me');
    return data;
  },

  async updateRiderAvailability(
    availabilityStatus: RiderAvailabilityStatus
  ): Promise<ApiResponse<RiderProfile>> {
    const { data } = await apiClient.patch<ApiResponse<RiderProfile>>('/riders/me/availability', {
      availabilityStatus,
    });
    return data;
  },
};
