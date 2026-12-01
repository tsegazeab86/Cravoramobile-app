import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authService,
  normalizeApiError,
  tokenStorage,
  type LoginPayload,
  type RegisterPayload,
} from '@/services/api';
import type { ApiErrorPayload, User } from '@/types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: ApiErrorPayload | null;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(tokenStorage.getAccessToken())
  );
  const [error, setError] = useState<ApiErrorPayload | null>(null);

  const refreshUser = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await authService.getCurrentUser();
      setUser(response.data);
    } catch (err) {
      tokenStorage.clear();
      setUser(null);
      setError(normalizeApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    setError(null);
    try {
      const response = await authService.login(payload);
      tokenStorage.setAccessToken(response.data.accessToken);
      if (response.data.refreshToken) {
        tokenStorage.setRefreshToken(response.data.refreshToken);
      }
      setUser(response.data.user);
      return response.data.user;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<User> => {
    setError(null);
    try {
      const response = await authService.register(payload);
      tokenStorage.setAccessToken(response.data.accessToken);
      if (response.data.refreshToken) {
        tokenStorage.setRefreshToken(response.data.refreshToken);
      }
      setUser(response.data.user);
      return response.data.user;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      error,
      login,
      register,
      logout,
      refreshUser,
      clearError,
    }),
    [user, isLoading, error, login, register, logout, refreshUser, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
