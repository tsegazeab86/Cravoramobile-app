import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DataTable,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  getStatusTone,
  type DataTableColumn,
} from '@/components/common';
import { CustomerShell } from '@/components/customer';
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

export function CustomerOrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const ordersQuery = useAsyncData(
    async () => {
      const res = await orderService.listCustomerOrders({
        page,
        limit: 10,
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
      header: 'Date',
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
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: APP_ROUTES.CUSTOMER_DASHBOARD },
        { label: 'Orders' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
    >
      <PageHeader
        title="Order History"
        description="Track active deliveries and inspect past order receipts."
        actions={
          <div className="w-48">
            <Select
              aria-label="Filter orders by status"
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
          emptyTitle="No orders found"
          emptyDescription="Your placed orders will appear here once backend order APIs are active."
        />

        {ordersQuery.data?.meta && (
          <Pagination
            page={ordersQuery.data.meta.page}
            totalPages={ordersQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </CustomerShell>
  );
}
