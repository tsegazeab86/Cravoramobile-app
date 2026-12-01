import { MapPin, Package, ShoppingBag, Star } from 'lucide-react';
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
import { CustomerShell } from '@/components/customer';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useAuth, useCart } from '@/hooks';
import { orderService, reviewService, userService } from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency, formatShortDate } from '@/utils';

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const { itemCount, subtotal } = useCart();

  const ordersQuery = useAsyncData(async () => {
    const res = await orderService.listCustomerOrders({ page: 1, limit: 5 });
    return res.data;
  }, []);

  const addressesQuery = useAsyncData(async () => {
    const res = await userService.getSavedAddresses();
    return res.data;
  }, []);

  const reviewsQuery = useAsyncData(async () => {
    const res = await reviewService.listCustomerReviews();
    return res.data;
  }, []);

  const orders = ordersQuery.data?.items ?? [];

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (order) => (
        <Link
          to={`/customer/orders/${order.id}`}
          className="font-mono text-xs font-semibold text-[#F97316] hover:underline"
        >
          {order.orderNumber}
        </Link>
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
        <StatusBadge label={order.status.replace(/_/g, ' ')} tone={getStatusTone(order.status)} />
      ),
    },
    {
      key: 'createdAt',
      header: 'Placed',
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
      render: (order) => <span className="font-medium">{formatCurrency(order.total)}</span>,
    },
  ];

  return (
    <CustomerShell breadcrumbs={[{ label: 'Customer' }, { label: 'Dashboard' }]}>
      <PageHeader
        title={`Welcome${user?.fullName ? `, ${user.fullName}` : ''}`}
        description="Manage your active cart, recent orders, saved delivery addresses, and reviews."
        actions={
          <Link to={APP_ROUTES.RESTAURANTS}>
            <Button variant="primary">Browse restaurants</Button>
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Active cart items"
          value={itemCount}
          helperText={`Subtotal ${formatCurrency(subtotal)}`}
          icon={<ShoppingBag className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Total orders"
          value={ordersQuery.data ? ordersQuery.data.meta.totalItems : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Completed & active'}
          icon={<Package className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Saved addresses"
          value={addressesQuery.data ? addressesQuery.data.length : '—'}
          helperText={addressesQuery.error ? 'Pending backend API' : 'Delivery locations'}
          icon={<MapPin className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Submitted reviews"
          value={reviewsQuery.data ? reviewsQuery.data.length : '—'}
          helperText={reviewsQuery.error ? 'Pending backend API' : 'Verified order ratings'}
          icon={<Star className="h-4 w-4" />}
        />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">Recent orders</h2>
          <Link
            to={APP_ROUTES.CUSTOMER_ORDERS}
            className="text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
          >
            View all orders
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={orders}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No orders placed yet"
          emptyDescription="Once you place an order, it will appear here for live tracking."
        />
      </section>
    </CustomerShell>
  );
}
