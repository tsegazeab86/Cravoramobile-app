import { DollarSign, PackageCheck, Store, Users } from 'lucide-react';
import {
  DashboardStatCard,
  DataTable,
  PageHeader,
  StatusBadge,
  getStatusTone,
  type DataTableColumn,
} from '@/components/common';
import { AdminShell } from '@/components/admin';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { orderService, restaurantService, userService } from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency, formatShortDate } from '@/utils';

export function AdminReportsPage() {
  const ordersQuery = useAsyncData(async () => {
    const res = await orderService.listAllOrders({ page: 1, limit: 50 });
    return res.data;
  }, []);

  const restaurantsQuery = useAsyncData(async () => {
    const res = await restaurantService.listRestaurants({ page: 1, limit: 1 });
    return res.data;
  }, []);

  const usersQuery = useAsyncData(async () => {
    const res = await userService.listUsers({ page: 1, limit: 1 });
    return res.data;
  }, []);

  const orders = ordersQuery.data?.items ?? [];
  const deliveredOrders = orders.filter((o) => o.status === 'DELIVERED');
  const grossRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.total, 0);

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (order) => (
        <span className="font-mono text-xs font-semibold text-[#111827]">
          {order.orderNumber}
        </span>
      ),
    },
    {
      key: 'restaurant',
      header: 'Restaurant',
      render: (order) => order.restaurant?.name ?? '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => (
        <StatusBadge
          label={order.status.replace(/_/g, ' ')}
          tone={getStatusTone(order.status)}
        />
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (order) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatShortDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (order) => <span className="font-semibold">{formatCurrency(order.total)}</span>,
    },
  ];

  return (
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Reports' },
      ]}
    >
      <PageHeader
        title="Platform Reports & Revenue"
        description="Operational totals aggregated strictly from live CRAVORA backend responses."
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Loaded gross volume"
          value={ordersQuery.data ? formatCurrency(grossRevenue) : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Non-cancelled orders'}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Delivered orders"
          value={ordersQuery.data ? deliveredOrders.length : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Within loaded ledger'}
          icon={<PackageCheck className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Total restaurants"
          value={restaurantsQuery.data ? restaurantsQuery.data.meta.totalItems : '—'}
          helperText={restaurantsQuery.error ? 'Pending backend API' : 'Partner storefronts'}
          icon={<Store className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Total users"
          value={usersQuery.data ? usersQuery.data.meta.totalItems : '—'}
          helperText={usersQuery.error ? 'Pending backend API' : 'Platform accounts'}
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-[#111827]">Transaction breakdown</h2>
        <DataTable
          columns={columns}
          data={orders}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No report data available"
          emptyDescription="Financial and fulfillment metrics will populate once backend reporting endpoints return order records."
        />
      </section>
    </AdminShell>
  );
}
