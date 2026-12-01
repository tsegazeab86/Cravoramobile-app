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
import { RiderShell } from '@/components/rider';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { deliveryService, normalizeApiError } from '@/services/api';
import type { Delivery, DeliveryStatus } from '@/types';
import { formatDateTime } from '@/utils';

const DELIVERY_FILTER_OPTIONS = [
  { label: 'All active statuses', value: '' },
  { label: 'Assigned', value: 'ASSIGNED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Picked up', value: 'PICKED_UP' },
  { label: 'In transit', value: 'IN_TRANSIT' },
];

const NEXT_DELIVERY_STEP: Partial<
  Record<DeliveryStatus, { next: DeliveryStatus; label: string }>
> = {
  ASSIGNED: { next: 'ACCEPTED', label: 'Accept run' },
  ACCEPTED: { next: 'PICKED_UP', label: 'Mark picked up' },
  PICKED_UP: { next: 'IN_TRANSIT', label: 'Start transit' },
  IN_TRANSIT: { next: 'DELIVERED', label: 'Mark delivered' },
};

export function RiderDeliveriesPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const deliveriesQuery = useAsyncData(
    async () => {
      const res = await deliveryService.listAssignedDeliveries({
        page,
        limit: 10,
        status: (status as DeliveryStatus) || undefined,
      });
      return res.data;
    },
    [page, status]
  );

  const handleStatusChange = async (deliveryId: string, nextStatus: DeliveryStatus) => {
    setUpdatingId(deliveryId);
    setActionError(null);
    try {
      await deliveryService.updateDeliveryStatus(deliveryId, nextStatus);
      await deliveriesQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
    } finally {
      setUpdatingId(null);
    }
  };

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
      key: 'pickup',
      header: 'Pickup',
      render: (delivery) => (
        <div>
          <p className="font-medium text-[#111827]">
            {delivery.order?.restaurant?.name ?? '—'}
          </p>
          {delivery.order?.restaurant?.phone && (
            <p className="text-xs text-[#6B7280]">{delivery.order.restaurant.phone}</p>
          )}
        </div>
      ),
    },
    {
      key: 'dropoff',
      header: 'Drop-off',
      render: (delivery) => (
        <div className="text-sm text-[#6B7280]">
          {delivery.order?.deliveryAddressSnapshot
            ? `${delivery.order.deliveryAddressSnapshot.street}, ${delivery.order.deliveryAddressSnapshot.city}`
            : '—'}
        </div>
      ),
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
      key: 'assignedAt',
      header: 'Assigned',
      render: (delivery) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {delivery.assignedAt ? formatDateTime(delivery.assignedAt) : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (delivery) => {
        const nextStep = NEXT_DELIVERY_STEP[delivery.status];
        return (
          <div className="flex items-center justify-end gap-2">
            {nextStep && (
              <Button
                variant="primary"
                size="sm"
                isLoading={updatingId === delivery.id}
                onClick={() => void handleStatusChange(delivery.id, nextStep.next)}
              >
                {nextStep.label}
              </Button>
            )}
            <Link to={`/rider/deliveries/${delivery.id}`}>
              <Button variant="outline" size="sm">
                View
              </Button>
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <RiderShell
      breadcrumbs={[
        { label: 'Rider', to: APP_ROUTES.RIDER_DASHBOARD },
        { label: 'Assigned Deliveries' },
      ]}
    >
      <PageHeader
        title="Assigned Deliveries"
        description="Accept assigned pickups and update customer delivery milestones in real time."
        actions={
          <div className="w-48">
            <Select
              aria-label="Filter assigned deliveries by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={DELIVERY_FILTER_OPTIONS}
            />
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={deliveriesQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={deliveriesQuery.isLoading}
          error={deliveriesQuery.error}
          onRetry={() => void deliveriesQuery.refetch()}
          emptyTitle="No assigned deliveries"
          emptyDescription="New delivery assignments will appear here when dispatched by CRAVORA."
        />

        {deliveriesQuery.data?.meta && (
          <Pagination
            page={deliveriesQuery.data.meta.page}
            totalPages={deliveriesQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </RiderShell>
  );
}
