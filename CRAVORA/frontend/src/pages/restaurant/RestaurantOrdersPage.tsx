import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  DataTable,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  getStatusTone,
  type DataTableColumn,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { normalizeApiError, orderService } from '@/services/api';
import type { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

const STATUS_FILTER_OPTIONS = [
  { label: 'All statuses', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready for pickup', value: 'READY_FOR_PICKUP' },
  { label: 'Out for delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const NEXT_STATUS_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  PENDING: { next: 'CONFIRMED', label: 'Confirm' },
  CONFIRMED: { next: 'PREPARING', label: 'Start preparing' },
  PREPARING: { next: 'READY_FOR_PICKUP', label: 'Mark ready' },
};

export function RestaurantOrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const ordersQuery = useAsyncData(
    async () => {
      const res = await orderService.listRestaurantOrders({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: (status as OrderStatus) || undefined,
      });
      return res.data;
    },
    [page, debouncedSearch, status]
  );

  const handleAdvanceStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    setActionError(null);
    try {
      await orderService.updateOrderStatus(orderId, nextStatus);
      await ordersQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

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
      render: (order) => (
        <div>
          <p className="font-medium text-[#111827]">{order.customer?.fullName ?? '—'}</p>
          {order.customer?.phone && (
            <p className="text-xs text-[#6B7280]">{order.customer.phone}</p>
          )}
        </div>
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
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (order) => {
        const nextAction = NEXT_STATUS_ACTION[order.status];
        return (
          <div className="flex items-center justify-end gap-2">
            {nextAction && (
              <Button
                variant="primary"
                size="sm"
                isLoading={updatingOrderId === order.id}
                onClick={() => void handleAdvanceStatus(order.id, nextAction.next)}
              >
                {nextAction.label}
              </Button>
            )}
            <Link to={`/restaurant/orders/${order.id}`}>
              <Button variant="outline" size="sm">
                Details
              </Button>
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Incoming Orders' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search order # or customer..."
    >
      <PageHeader
        title="Incoming Orders"
        description="Accept incoming tickets, update preparation stages, and coordinate rider pickup."
        actions={
          <div className="w-48">
            <Select
              aria-label="Filter incoming orders by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={ordersQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={ordersQuery.isLoading}
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          emptyTitle="No incoming orders"
          emptyDescription="Incoming restaurant orders will appear here once backend order APIs are connected."
        />

        {ordersQuery.data?.meta && (
          <Pagination
            page={ordersQuery.data.meta.page}
            totalPages={ordersQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </RestaurantShell>
  );
}
