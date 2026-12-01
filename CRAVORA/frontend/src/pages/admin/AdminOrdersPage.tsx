import { useState } from 'react';
import {
  DataTable,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  getStatusTone,
  type DataTableColumn,
} from '@/components/common';
import { AdminShell } from '@/components/admin';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { orderService } from '@/services/api';
import type { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

const ORDER_STATUS_OPTIONS = [
  { label: 'All statuses', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready for pickup', value: 'READY_FOR_PICKUP' },
  { label: 'Out for delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const ordersQuery = useAsyncData(
    async () => {
      const res = await orderService.listAllOrders({
        page,
        limit: 12,
        search: debouncedSearch || undefined,
        status: (status as OrderStatus) || undefined,
      });
      return res.data;
    },
    [page, debouncedSearch, status]
  );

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
      key: 'createdAt',
      header: 'Created',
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
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Orders' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search order #, customer, or restaurant..."
    >
      <PageHeader
        title="Global Order Management"
        description="Inspect platform-wide orders, payment statuses, and delivery progress."
        actions={
          <div className="w-48">
            <Select
              aria-label="Filter global orders by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={ORDER_STATUS_OPTIONS}
            />
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <DataTable
          columns={columns}
          data={ordersQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No orders recorded"
          emptyDescription="Platform orders will populate here once backend order APIs are connected."
        />

        {ordersQuery.data?.meta && (
          <Pagination
            page={ordersQuery.data.meta.page}
            totalPages={ordersQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </AdminShell>
  );
}
