import type { ApiResponse, PaginatedResult, SavedAddress, User, UserRole } from '@/types';
import { apiClient } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * User profile, saved addresses, and admin user management endpoints.
 */

export interface UpdateProfilePayload {
  fullName: string;
  phone?: string | null;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}

export const userService = {
  async getProfile(): Promise<ApiResponse<User>> {
    const { data } = await apiClient.get<ApiResponse<User>>('/users/me');
    return data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<ApiResponse<User>> {
    const { data } = await apiClient.patch<ApiResponse<User>>('/users/me', payload);
    return data;
  },

  async getSavedAddresses(): Promise<ApiResponse<SavedAddress[]>> {
    const { data } = await apiClient.get<ApiResponse<SavedAddress[]>>('/users/me/addresses');
    return data;
  },

  async createAddress(payload: Omit<SavedAddress, 'id'>): Promise<ApiResponse<SavedAddress>> {
    const { data } = await apiClient.post<ApiResponse<SavedAddress>>(
      '/users/me/addresses',
      payload
    );
    return data;
  },

  async deleteAddress(addressId: string): Promise<ApiResponse<{ deleted: boolean }>> {
    const { data } = await apiClient.delete<ApiResponse<{ deleted: boolean }>>(
      `/users/me/addresses/${addressId}`
    );
    return data;
  },

  async listUsers(params?: ListUsersParams): Promise<ApiResponse<PaginatedResult<User>>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedResult<User>>>('/users', { params });
    return data;
  },

  async updateUserStatus(userId: string, isActive: boolean): Promise<ApiResponse<User>> {
    const { data } = await apiClient.patch<ApiResponse<User>>(`/users/${userId}/status`, {
      isActive,
    });
    return data;
  },
};
