import type { ReactNode } from 'react';
import {
  BarChart3,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '@/components/layout';
import type { BreadcrumbItem } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';

const RESTAURANT_NAV: DashboardNavItem[] = [
  {
    label: 'Overview',
    to: APP_ROUTES.RESTAURANT_DASHBOARD,
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Menu',
    to: APP_ROUTES.RESTAURANT_MENU,
    icon: <UtensilsCrossed className="h-4 w-4" />,
  },
  {
    label: 'Categories',
    to: APP_ROUTES.RESTAURANT_CATEGORIES,
    icon: <FolderTree className="h-4 w-4" />,
  },
  {
    label: 'Incoming Orders',
    to: APP_ROUTES.RESTAURANT_ORDERS,
    icon: <ClipboardList className="h-4 w-4" />,
  },
  {
    label: 'Sales',
    to: APP_ROUTES.RESTAURANT_SALES,
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Profile',
    to: APP_ROUTES.RESTAURANT_PROFILE,
    icon: <Store className="h-4 w-4" />,
  },
];

export interface RestaurantShellProps {
  breadcrumbs: BreadcrumbItem[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
}

export function RestaurantShell({
  breadcrumbs,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search orders or dishes...',
  children,
}: RestaurantShellProps) {
  return (
    <DashboardLayout
      portalTitle="Restaurant Portal"
      navItems={RESTAURANT_NAV}
      breadcrumbs={breadcrumbs}
      profileRoute={APP_ROUTES.RESTAURANT_PROFILE}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchPlaceholder={searchPlaceholder}
    >
      {children}
    </DashboardLayout>
  );
}
