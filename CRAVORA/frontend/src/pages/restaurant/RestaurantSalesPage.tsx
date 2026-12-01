import { DollarSign, PackageCheck, Receipt, XCircle } from 'lucide-react';
import {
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
import { orderService } from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency, formatShortDate } from '@/utils';

export function RestaurantSalesPage() {
  const ordersQuery = useAsyncData(async () => {
    const res = await orderService.listRestaurantOrders({ page: 1, limit: 50 });
    return res.data;
  }, []);

  const orders = ordersQuery.data?.items ?? [];
  const completedOrders = orders.filter((o) => o.status === 'DELIVERED');
  const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED');
  const grossSales = orders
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
      key: 'date',
      header: 'Date',
      render: (order) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatShortDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Order Status',
      render: (order) => (
        <StatusBadge
          label={order.status.replace(/_/g, ' ')}
          tone={getStatusTone(order.status)}
        />
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (order) => (
        <StatusBadge
          label={order.paymentStatus}
          tone={getStatusTone(order.paymentStatus)}
        />
      ),
    },
    {
      key: 'subtotal',
      header: 'Subtotal',
      align: 'right',
      render: (order) => formatCurrency(order.subtotal),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (order) => <span className="font-semibold">{formatCurrency(order.total)}</span>,
    },
  ];

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Sales' },
      ]}
    >
      <PageHeader
        title="Sales Overview"
        description="Revenue figures calculated strictly from your loaded restaurant orders."
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Gross order volume"
          value={ordersQuery.data ? formatCurrency(grossSales) : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Non-cancelled loaded orders'}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Delivered orders"
          value={ordersQuery.data ? completedOrders.length : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Completed fulfillments'}
          icon={<PackageCheck className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Total loaded orders"
          value={ordersQuery.data ? orders.length : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Across current query'}
          icon={<Receipt className="h-4 w-4" />}
        />
        <DashboardStatCard
          label="Cancelled orders"
          value={ordersQuery.data ? cancelledOrders.length : '—'}
          helperText={ordersQuery.error ? 'Pending backend API' : 'Excluded from gross volume'}
          icon={<XCircle className="h-4 w-4" />}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-[#111827]">Order ledger</h2>
        <DataTable
          columns={columns}
          data={orders}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No sales records available"
          emptyDescription="Completed order transactions will populate your restaurant ledger once backend APIs are connected."
        />
      </section>
    </RestaurantShell>
  );
}
