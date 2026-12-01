import type { ReactNode } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Package,
  ShoppingBag,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '@/components/layout';
import type { BreadcrumbItem } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';

const CUSTOMER_NAV: DashboardNavItem[] = [
  {
    label: 'Overview',
    to: APP_ROUTES.CUSTOMER_DASHBOARD,
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Shopping Cart',
    to: APP_ROUTES.CUSTOMER_CART,
    icon: <ShoppingBag className="h-4 w-4" />,
  },
  {
    label: 'Orders',
    to: APP_ROUTES.CUSTOMER_ORDERS,
    icon: <Package className="h-4 w-4" />,
  },
  {
    label: 'Saved Addresses',
    to: APP_ROUTES.CUSTOMER_ADDRESSES,
    icon: <MapPin className="h-4 w-4" />,
  },
  {
    label: 'Reviews',
    to: APP_ROUTES.CUSTOMER_REVIEWS,
    icon: <Star className="h-4 w-4" />,
  },
  {
    label: 'Profile',
    to: APP_ROUTES.CUSTOMER_PROFILE,
    icon: <UserIcon className="h-4 w-4" />,
  },
];

export interface CustomerShellProps {
  breadcrumbs: BreadcrumbItem[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  children: ReactNode;
}

export function CustomerShell({
  breadcrumbs,
  searchValue,
  onSearchChange,
  children,
}: CustomerShellProps) {
  return (
    <DashboardLayout
      portalTitle="Customer Portal"
      navItems={CUSTOMER_NAV}
      breadcrumbs={breadcrumbs}
      profileRoute={APP_ROUTES.CUSTOMER_PROFILE}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search orders..."
    >
      {children}
    </DashboardLayout>
  );
}
