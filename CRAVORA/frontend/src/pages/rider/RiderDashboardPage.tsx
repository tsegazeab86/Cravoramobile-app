import { useState } from 'react';
import { Bike, CheckCircle2, History, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Button,
  DashboardStatCard,
  DataTable,
  PageHeader,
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
import type { Delivery, RiderAvailabilityStatus } from '@/types';
import { formatDateTime } from '@/utils';

const AVAILABILITY_OPTIONS = [
  { label: 'Available', value: 'AVAILABLE' },
  { label: 'Busy', value: 'BUSY' },
  { label: 'Offline', value: 'OFFLINE' },
];

export function RiderDashboardPage() {
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  const profileQuery = useAsyncData(async () => {
    const res = await deliveryService.getRiderProfile();
    return res.data;
  }, []);

  const assignedQuery = useAsyncData(async () => {
    const res = await deliveryService.listAssignedDeliveries({ page: 1, limit: 8 });
    return res.data;
  }, []);

  const historyQuery = useAsyncData(async () => {
    const res = await deliveryService.listDeliveryHistory({ page: 1, limit: 5 });
    return res.data;
  }, []);

  const handleAvailabilityChange = async (nextStatus: RiderAvailabilityStatus) => {
    setIsUpdatingAvailability(true);
    setAvailabilityError(null);
    try {
      await deliveryService.updateRiderAvailability(nextStatus);
      await profileQuery.refetch();
    } catch (err) {
      setAvailabilityError(normalizeApiError(err).message);
    } finally {
      setIsUpdatingAvailability(false);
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
      header: 'Pickup Restaurant',
      render: (delivery) => delivery.order?.restaurant?.name ?? '—',
    },
    {
      key: 'dropoff',
      header: 'Drop-off Address',
      render: (delivery) =>
        delivery.order?.deliveryAddressSnapshot
          ? `${delivery.order.deliveryAddressSnapshot.street}, ${delivery.order.deliveryAddressSnapshot.city}`
          : '—',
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
  ];

  const riderProfile = profileQuery.data;

  return (
    <RiderShell breadcrumbs={[{ label: 'Rider' }, { label: 'Dashboard' }]}>
      <PageHeader
        title="Rider Dispatch Dashboard"
        description="Control your dispatch availability and manage active restaurant pickups."
        actions={
          <div className="flex items-center gap-3">
            <div className="w-44">
              <Select
                aria-label="Rider availability status"
                value={riderProfile?.availabilityStatus ?? 'OFFLINE'}
                disabled={isUpdatingAvailability || !riderProfile}
                onChange={(e) =>
                  void handleAvailabilityChange(e.target.value as RiderAvailabilityStatus)
                }
                options={AVAILABILITY_OPTIONS}
              />
            </div>
            <Link to={APP_ROUTES.RIDER_DELIVERIES}>
              <Button variant="primary">Active queue</Button>
            </Link>
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={availabilityError} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardStatCard
            label="Availability"
            value={riderProfile ? riderProfile.availabilityStatus : '—'}
            helperText={profileQuery.error ? 'Pending backend API' : 'Dispatch status'}
            icon={<Bike className="h-4 w-4" />}
          />
          <DashboardStatCard
            label="Assigned deliveries"
            value={assignedQuery.data ? assignedQuery.data.meta.totalItems : '—'}
            helperText={assignedQuery.error ? 'Pending backend API' : 'Active assignments'}
            icon={<Truck className="h-4 w-4" />}
          />
          <DashboardStatCard
            label="Completed history"
            value={historyQuery.data ? historyQuery.data.meta.totalItems : '—'}
            helperText={historyQuery.error ? 'Pending backend API' : 'Total past runs'}
            icon={<History className="h-4 w-4" />}
          />
          <DashboardStatCard
            label="Vehicle"
            value={riderProfile ? riderProfile.vehicleType : '—'}
            helperText={
              riderProfile?.vehicleRegistration ??
              (profileQuery.error ? 'Pending backend API' : 'No registration set')
            }
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
        </div>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#111827]">Assigned deliveries</h2>
            <Link
              to={APP_ROUTES.RIDER_DELIVERIES}
              className="text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
            >
              Manage all deliveries
            </Link>
          </div>

          <DataTable
            columns={columns}
            data={assignedQuery.data?.items ?? []}
            rowKey={(row) => row.id}
            isLoading={assignedQuery.isLoading}
            error={assignedQuery.error}
            onRetry={() => void assignedQuery.refetch()}
            emptyTitle="No active deliveries assigned"
            emptyDescription="Assigned delivery dispatches will appear here once backend delivery APIs are active."
          />
        </section>
      </div>
    </RiderShell>
  );
}
