import type { ApiResponse, Notification } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * User notifications feed and read-status endpoints.
 */

export const notificationService = {
  async listNotifications(): Promise<ApiResponse<Notification[]>> {
    const { data } = await apiClient.get<ApiResponse<Notification[]>>('/notifications');
    return data;
  },

  async markAsRead(notificationId: string): Promise<ApiResponse<Notification>> {
    const { data } = await apiClient.patch<ApiResponse<Notification>>(
      `/notifications/${notificationId}/read`
    );
    return data;
  },

  async markAllAsRead(): Promise<ApiResponse<{ updated: number }>> {
    const { data } = await apiClient.patch<ApiResponse<{ updated: number }>>(
      '/notifications/read-all'
    );
    return data;
  },
};
