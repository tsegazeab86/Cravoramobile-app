import type { ReactNode } from 'react';
import {
  BarChart3,
  Bike,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Settings,
  Store,
  Users,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '@/components/layout';
import type { BreadcrumbItem } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';

const ADMIN_NAV: DashboardNavItem[] = [
  {
    label: 'Overview',
    to: APP_ROUTES.ADMIN_DASHBOARD,
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Users',
    to: APP_ROUTES.ADMIN_USERS,
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Restaurants',
    to: APP_ROUTES.ADMIN_RESTAURANTS,
    icon: <Store className="h-4 w-4" />,
  },
  {
    label: 'Riders',
    to: APP_ROUTES.ADMIN_RIDERS,
    icon: <Bike className="h-4 w-4" />,
  },
  {
    label: 'Orders',
    to: APP_ROUTES.ADMIN_ORDERS,
    icon: <ClipboardList className="h-4 w-4" />,
  },
  {
    label: 'Categories',
    to: APP_ROUTES.ADMIN_CATEGORIES,
    icon: <FolderTree className="h-4 w-4" />,
  },
  {
    label: 'Reports',
    to: APP_ROUTES.ADMIN_REPORTS,
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    to: APP_ROUTES.ADMIN_SETTINGS,
    icon: <Settings className="h-4 w-4" />,
  },
];

export interface AdminShellProps {
  breadcrumbs: BreadcrumbItem[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
}

export function AdminShell({
  breadcrumbs,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search platform records...',
  children,
}: AdminShellProps) {
  return (
    <DashboardLayout
      portalTitle="Super Admin"
      navItems={ADMIN_NAV}
      breadcrumbs={breadcrumbs}
      profileRoute={APP_ROUTES.ADMIN_SETTINGS}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchPlaceholder={searchPlaceholder}
    >
      {children}
    </DashboardLayout>
  );
}
