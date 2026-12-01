import { ClipboardList, DollarSign, Store, UtensilsCrossed } from 'lucide-react';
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
import { RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { menuService, orderService, restaurantService } from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

export function RestaurantDashboardPage() {
  const restaurantQuery = useAsyncData(async () => {
    const res = await restaurantService.getOwnerRestaurant();
    return res.data;
  }, []);

  const ordersQuery = useAsyncData(async () => {
    const res = await orderService.listRestaurantOrders({ page: 1, limit: 8 });
    return res.data;
  }, []);

  const menuQuery = useAsyncData(async () => {
    const restaurantId = restaurantQuery.data?.id;
    const res = await menuService.listMenuItems(
      restaurantId ? { restaurantId } : undefined
    );
    return res.data;
  }, [restaurantQuery.data?.id]);

  const restaurant = restaurantQuery.data;
  const orders = ordersQuery.data?.items ?? [];
  const totalSales = ordersQuery.data
    ? orders
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((acc, o) => acc + o.total, 0)
    : null;

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (order) => (
        <Link
          to={`/restaurant/orders/${order.id}`}
          className="font-mono text-xs font-semibold text-[#F97316] hover:underline"
        >
          {order.orderNumber}
        </Link>
      ),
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
      header: 'Received',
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
    <RestaurantShell breadcrumbs={[{ label: 'Restaurant' }, { label: 'Dashboard' }]}>
      <PageHeader
        title={restaurant ? restaurant.name : 'Restaurant Dashboard'}
        description="Monitor incoming kitchen orders, menu catalog status, and storefront readiness."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link to={APP_ROUTES.RESTAURANT_MENU}>
              <Button variant="outline">Manage menu</Button>
            </Link>
            <Link to={APP_ROUTES.RESTAURANT_ORDERS}>
              <Button variant="primary">View incoming orders</Button>
            </Link>
          </div>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Storefront status"
          value={
            restaurant
              ? restaurant.isApproved
                ? restaurant.isActive
                  ? 'Active'
                  : 'Paused'
                : 'Pending Approval'
              : '—'
          }
          helperText={restaurantQuery.error ? 'Pending backend API' : 'Live kitchen availability'}
          icon={<Store className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Incoming orders"
          value={ordersQuery.data ? ordersQuery.data.meta.totalItems : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Total kitchen orders'}
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Menu items"
          value={menuQuery.data ? menuQuery.data.length : '—'}
          helperText={menuQuery.error ? 'Pending backend API' : 'Published & hidden dishes'}
          icon={<UtensilsCrossed className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Loaded page revenue"
          value={totalSales !== null ? formatCurrency(totalSales) : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Non-cancelled orders'}
          icon={<DollarSign className="h-4 w-4" />}
        />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">Recent incoming orders</h2>
          <Link
            to={APP_ROUTES.RESTAURANT_ORDERS}
            className="text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
          >
            Open order queue
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={orders}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No incoming orders"
          emptyDescription="Customer orders for your restaurant will appear here once backend order APIs are connected."
        />
      </section>
    </RestaurantShell>
  );
}
