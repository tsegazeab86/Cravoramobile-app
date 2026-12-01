import { Bike, ClipboardList, Store, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Button,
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
import { formatCurrency, formatDateTime } from '@/utils';

export function AdminDashboardPage() {
  const usersQuery = useAsyncData(async () => {
    const res = await userService.listUsers({ page: 1, limit: 1 });
    return res.data;
  }, []);

  const ridersQuery = useAsyncData(async () => {
    const res = await userService.listUsers({ page: 1, limit: 1, role: 'DELIVERY_RIDER' });
    return res.data;
  }, []);

  const restaurantsQuery = useAsyncData(async () => {
    const res = await restaurantService.listRestaurants({ page: 1, limit: 1 });
    return res.data;
  }, []);

  const ordersQuery = useAsyncData(async () => {
    const res = await orderService.listAllOrders({ page: 1, limit: 8 });
    return res.data;
  }, []);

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
      key: 'customer',
      header: 'Customer',
      render: (order) => order.customer?.fullName ?? '—',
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
      key: 'createdAt',
      header: 'Placed',
      render: (order) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatDateTime(order.createdAt)}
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
    <AdminShell breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}>
      <PageHeader
        title="Platform Operations Overview"
        description="Monitor platform users, restaurant partner approvals, active couriers, and global order flow."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link to={APP_ROUTES.ADMIN_RESTAURANTS}>
              <Button variant="outline">Review restaurants</Button>
            </Link>
            <Link to={APP_ROUTES.ADMIN_ORDERS}>
              <Button variant="primary">View all orders</Button>
            </Link>
          </div>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Registered users"
          value={usersQuery.data ? usersQuery.data.meta.totalItems : '—'}
          helperText={usersQuery.error ? 'Pending backend API' : 'All account roles'}
          icon={<Users className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Restaurants"
          value={restaurantsQuery.data ? restaurantsQuery.data.meta.totalItems : '—'}
          helperText={restaurantsQuery.error ? 'Pending backend API' : 'Partner storefronts'}
          icon={<Store className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Delivery riders"
          value={ridersQuery.data ? ridersQuery.data.meta.totalItems : '—'}
          helperText={ridersQuery.error ? 'Pending backend API' : 'Courier accounts'}
          icon={<Bike className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Platform orders"
          value={ordersQuery.data ? ordersQuery.data.meta.totalItems : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Total recorded orders'}
          icon={<ClipboardList className="h-4 w-4" />}
        />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">Recent platform orders</h2>
          <Link
            to={APP_ROUTES.ADMIN_ORDERS}
            className="text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
          >
            View full ledger
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={ordersQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No platform orders recorded"
          emptyDescription="Global order activity will populate here once backend admin APIs are active."
        />
      </section>
    </AdminShell>
  );
}
