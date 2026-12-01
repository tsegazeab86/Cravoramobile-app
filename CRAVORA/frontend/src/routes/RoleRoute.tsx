import { Navigate, Outlet } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { UserRole } from '@/types';

export interface RoleRouteProps {
  allowedRoles: UserRole[];
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB]">
        <LoadingSpinner size="lg" label="Checking permissions" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={APP_ROUTES.LOGIN} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={APP_ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}
