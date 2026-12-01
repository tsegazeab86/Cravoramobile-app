import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  SkeletonLoader,
  StatusBadge,
  getStatusTone,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { RiderShell } from '@/components/rider';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { deliveryService, normalizeApiError } from '@/services/api';
import type { DeliveryStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

const RIDER_STEPS: { status: DeliveryStatus; label: string }[] = [
  { status: 'ACCEPTED', label: 'Accept Assignment' },
  { status: 'PICKED_UP', label: 'Confirm Pickup' },
  { status: 'IN_TRANSIT', label: 'In Transit to Customer' },
  { status: 'DELIVERED', label: 'Complete Delivery' },
];

export function RiderDeliveryDetailsPage() {
  const { deliveryId = '' } = useParams();
  const [updatingStatus, setUpdatingStatus] = useState<DeliveryStatus | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const deliveryQuery = useAsyncData(
    async () => {
      const res = await deliveryService.getDeliveryById(deliveryId);
      return res.data;
    },
    [deliveryId],
    Boolean(deliveryId)
  );

  const delivery = deliveryQuery.data;
  const order = delivery?.order;

  const handleStatusUpdate = async (nextStatus: DeliveryStatus) => {
    if (!delivery) return;
    setUpdatingStatus(nextStatus);
    setActionError(null);
    try {
      await deliveryService.updateDeliveryStatus(delivery.id, nextStatus);
      await deliveryQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <RiderShell
      breadcrumbs={[
        { label: 'Rider', to: APP_ROUTES.RIDER_DASHBOARD },
        { label: 'Deliveries', to: APP_ROUTES.RIDER_DELIVERIES },
        { label: order?.orderNumber ?? 'Delivery Details' },
      ]}
    >
      <PageHeader
        title={order ? `Delivery for ${order.orderNumber}` : 'Delivery Details'}
        description="Coordinate restaurant pickup, verify items, and update customer delivery progress."
        actions={
          <Link to={APP_ROUTES.RIDER_DELIVERIES}>
            <Button variant="outline" size="sm">
              Back to queue
            </Button>
          </Link>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        {deliveryQuery.isLoading ? (
          <SkeletonLoader variant="card" count={2} />
        ) : deliveryQuery.error ? (
          <ErrorState
            title="Delivery details unavailable"
            message={deliveryQuery.error.message}
            onRetry={() => void deliveryQuery.refetch()}
          />
        ) : !delivery ? (
          <EmptyState
            title="Delivery not found"
            description="No delivery assignment matched that reference."
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <h2 className="text-base font-semibold text-[#111827]">Route & Handoff</h2>
                  <StatusBadge
                    label={delivery.status.replace(/_/g, ' ')}
                    tone={getStatusTone(delivery.status)}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Pickup Restaurant
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[#111827]">
                      {order?.restaurant?.name ?? '—'}
                    </dd>
                    {order?.restaurant?.phone && (
                      <dd className="mt-0.5 text-xs text-[#6B7280]">{order.restaurant.phone}</dd>
                    )}
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Drop-off Customer
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[#111827]">
                      {order?.customer?.fullName ?? '—'}
                    </dd>
                    {order?.customer?.phone && (
                      <dd className="mt-0.5 text-xs text-[#6B7280]">{order.customer.phone}</dd>
                    )}
                    {order?.deliveryAddressSnapshot && (
                      <dd className="mt-1 text-sm text-[#6B7280]">
                        {order.deliveryAddressSnapshot.street},{' '}
                        {order.deliveryAddressSnapshot.city},{' '}
                        {order.deliveryAddressSnapshot.country}
                      </dd>
                    )}
                  </div>
                </dl>

                {order?.deliveryAddressSnapshot?.instructions && (
                  <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-[#6B7280]">
                    Drop-off instructions: {order.deliveryAddressSnapshot.instructions}
                  </p>
                )}
              </div>

              {order?.items && order.items.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h2 className="text-base font-semibold text-[#111827]">Package checklist</h2>
                  <ul className="mt-4 divide-y divide-gray-100 text-sm">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between py-2.5">
                        <span>
                          <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                          {item.itemNameSnapshot}
                        </span>
                        <span className="text-[#6B7280] tabular-nums">
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-base font-semibold text-[#111827]">Update delivery status</h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Progress the delivery stage as you pick up and deliver the order.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  {RIDER_STEPS.map((step) => (
                    <Button
                      key={step.status}
                      variant={delivery.status === step.status ? 'secondary' : 'outline'}
                      disabled={
                        delivery.status === step.status ||
                        delivery.status === 'DELIVERED' ||
                        delivery.status === 'CANCELLED'
                      }
                      isLoading={updatingStatus === step.status}
                      onClick={() => void handleStatusUpdate(step.status)}
                    >
                      {step.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h3 className="text-sm font-semibold text-[#111827]">Timestamps</h3>
                <dl className="mt-3 space-y-2 text-xs text-[#6B7280]">
                  <div className="flex justify-between">
                    <dt>Assigned at</dt>
                    <dd className="tabular-nums text-[#111827]">
                      {delivery.assignedAt ? formatDateTime(delivery.assignedAt) : '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Picked up at</dt>
                    <dd className="tabular-nums text-[#111827]">
                      {delivery.pickedUpAt ? formatDateTime(delivery.pickedUpAt) : '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Delivered at</dt>
                    <dd className="tabular-nums text-[#111827]">
                      {delivery.deliveredAt ? formatDateTime(delivery.deliveredAt) : '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        )}
      </div>
    </RiderShell>
  );
}
