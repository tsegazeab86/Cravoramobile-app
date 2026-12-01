import type { ReactNode } from 'react';
import { Bike, History, LayoutDashboard, Truck } from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '@/components/layout';
import type { BreadcrumbItem } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';

const RIDER_NAV: DashboardNavItem[] = [
  {
    label: 'Overview',
    to: APP_ROUTES.RIDER_DASHBOARD,
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Assigned Deliveries',
    to: APP_ROUTES.RIDER_DELIVERIES,
    icon: <Truck className="h-4 w-4" />,
  },
  {
    label: 'Delivery History',
    to: APP_ROUTES.RIDER_HISTORY,
    icon: <History className="h-4 w-4" />,
  },
  {
    label: 'Rider Profile',
    to: APP_ROUTES.RIDER_PROFILE,
    icon: <Bike className="h-4 w-4" />,
  },
];

export interface RiderShellProps {
  breadcrumbs: BreadcrumbItem[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  children: ReactNode;
}

export function RiderShell({
  breadcrumbs,
  searchValue,
  onSearchChange,
  children,
}: RiderShellProps) {
  return (
    <DashboardLayout
      portalTitle="Rider Portal"
      navItems={RIDER_NAV}
      breadcrumbs={breadcrumbs}
      profileRoute={APP_ROUTES.RIDER_PROFILE}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search deliveries..."
    >
      {children}
    </DashboardLayout>
  );
}
