import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DataTable,
  PageHeader,
  Pagination,
  StatusBadge,
  getStatusTone,
  type DataTableColumn,
} from '@/components/common';
import { RiderShell } from '@/components/rider';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { deliveryService } from '@/services/api';
import type { Delivery } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

export function RiderHistoryPage() {
  const [page, setPage] = useState(1);

  const historyQuery = useAsyncData(
    async () => {
      const res = await deliveryService.listDeliveryHistory({ page, limit: 10 });
      return res.data;
    },
    [page]
  );

  const columns: DataTableColumn<Delivery>[] = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (delivery) => (
        <Link
          to={`/rider/deliveries/${delivery.id}`}
          className="font-mono text-xs font-semibold text-[#F97316] hover:underline"
        >
          {delivery.order?.orderNumber ?? delivery.id}
        </Link>
      ),
    },
    {
      key: 'restaurant',
      header: 'Restaurant',
      render: (delivery) => delivery.order?.restaurant?.name ?? '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (delivery) => (
        <StatusBadge
          label={delivery.status.replace(/_/g, ' ')}
          tone={getStatusTone(delivery.status)}
        />
      ),
    },
    {
      key: 'deliveredAt',
      header: 'Completed',
      render: (delivery) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {delivery.deliveredAt ? formatDateTime(delivery.deliveredAt) : '—'}
        </span>
      ),
    },
    {
      key: 'fee',
      header: 'Delivery Fee',
      align: 'right',
      render: (delivery) =>
        delivery.order ? (
          <span className="font-semibold">{formatCurrency(delivery.order.deliveryFee)}</span>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <RiderShell
      breadcrumbs={[
        { label: 'Rider', to: APP_ROUTES.RIDER_DASHBOARD },
        { label: 'Delivery History' },
      ]}
    >
      <PageHeader
        title="Delivery History"
        description="Completed and cancelled delivery assignments recorded on your courier account."
      />

      <div className="mt-6 space-y-6">
        <DataTable
          columns={columns}
          data={historyQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={historyQuery.isLoading}
          error={historyQuery.error}
          onRetry={() => void historyQuery.refetch()}
          emptyTitle="No delivery history yet"
          emptyDescription="Completed deliveries will appear here once backend delivery APIs are active."
        />

        {historyQuery.data?.meta && (
          <Pagination
            page={historyQuery.data.meta.page}
            totalPages={historyQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </RiderShell>
  );
}
