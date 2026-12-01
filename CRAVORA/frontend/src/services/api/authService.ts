import type { ApiResponse, User } from '@/types';
import { apiClient, tokenStorage } from './apiClient';

/**
 * Pending Backend Integration (Stage 3+):
 * These methods define the typed frontend contract for JWT authentication.
 * Endpoint paths must be verified once the Stage 3 backend auth routes are approved.
 */

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface AuthTokensResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<AuthTokensResponse>> {
    const { data } = await apiClient.post<ApiResponse<AuthTokensResponse>>(
      '/auth/login',
      payload
    );
    return data;
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<AuthTokensResponse>> {
    const { data } = await apiClient.post<ApiResponse<AuthTokensResponse>>(
      '/auth/register',
      payload
    );
    return data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<ApiResponse<{ sent: boolean }>> {
    const { data } = await apiClient.post<ApiResponse<{ sent: boolean }>>(
      '/auth/forgot-password',
      payload
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<{ reset: boolean }>> {
    const { data } = await apiClient.post<ApiResponse<{ reset: boolean }>>(
      '/auth/reset-password',
      payload
    );
    return data;
  },

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthTokensResponse>> {
    const { data } = await apiClient.post<ApiResponse<AuthTokensResponse>>('/auth/refresh', {
      refreshToken,
    });
    return data;
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
    return data;
  },

  async logout(): Promise<void> {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : undefined);
    } finally {
      tokenStorage.clear();
    }
  },
};
