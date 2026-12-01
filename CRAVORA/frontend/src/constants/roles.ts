import type { UserRole } from '@/types';
import { APP_ROUTES } from './routes';

export const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  RESTAURANT_OWNER: 'Restaurant Owner',
  DELIVERY_RIDER: 'Delivery Rider',
  SUPER_ADMIN: 'Super Admin',
};

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  CUSTOMER: APP_ROUTES.CUSTOMER_DASHBOARD,
  RESTAURANT_OWNER: APP_ROUTES.RESTAURANT_DASHBOARD,
  DELIVERY_RIDER: APP_ROUTES.RIDER_DASHBOARD,
  SUPER_ADMIN: APP_ROUTES.ADMIN_DASHBOARD,
};
