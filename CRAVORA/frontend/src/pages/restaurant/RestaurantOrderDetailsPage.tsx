import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Button,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  SkeletonLoader,
  StatusBadge,
  getStatusTone,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { normalizeApiError, orderService } from '@/services/api';
import type { OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

const KITCHEN_ACTIONS: { status: OrderStatus; label: string }[] = [
  { status: 'CONFIRMED', label: 'Confirm Order' },
  { status: 'PREPARING', label: 'Mark Preparing' },
  { status: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
];

export function RestaurantOrderDetailsPage() {
  const { orderId = '' } = useParams();
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const orderQuery = useAsyncData(
    async () => {
      const res = await orderService.getOrderById(orderId);
      return res.data;
    },
    [orderId],
    Boolean(orderId)
  );

  const order = orderQuery.data;

  const handleStatusUpdate = async (nextStatus: OrderStatus) => {
    if (!order) return;
    setUpdatingStatus(nextStatus);
    setActionError(null);
    try {
      await orderService.updateOrderStatus(order.id, nextStatus);
      setCancelModalOpen(false);
      await orderQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Orders', to: APP_ROUTES.RESTAURANT_ORDERS },
        { label: order?.orderNumber ?? 'Order Details' },
      ]}
    >
      <PageHeader
        title={order ? `Order ${order.orderNumber}` : 'Order Details'}
        description={
          order
            ? `Placed on ${formatDateTime(order.createdAt)} · Customer: ${order.customer?.fullName ?? 'Guest'}`
            : 'Inspect kitchen ticket items and update order progress.'
        }
        actions={
          <Link to={APP_ROUTES.RESTAURANT_ORDERS}>
            <Button variant="outline" size="sm">
              Back to orders
            </Button>
          </Link>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        {orderQuery.isLoading ? (
          <SkeletonLoader variant="card" count={2} />
        ) : orderQuery.error ? (
          <ErrorState
            title="Order details unavailable"
            message={orderQuery.error.message}
            onRetry={() => void orderQuery.refetch()}
          />
        ) : !order ? (
          <EmptyState
            title="Order not found"
            description="No restaurant order matched that identifier."
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <h2 className="text-base font-semibold text-[#111827]">Ticket items</h2>
                  <StatusBadge
                    label={order.status.replace(/_/g, ' ')}
                    tone={getStatusTone(order.status)}
                  />
                </div>

                <ul className="mt-4 divide-y divide-gray-100">
                  {(order.items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#111827]">
                          <span className="tabular-nums">{item.quantity}×</span>{' '}
                          {item.itemNameSnapshot}
                        </p>
                        <p className="text-xs text-[#6B7280] tabular-nums">
                          {formatCurrency(item.unitPrice)} each
                        </p>
                      </div>
                      <span className="font-semibold text-[#111827] tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280]">Subtotal</dt>
                    <dd className="tabular-nums">{formatCurrency(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280]">Delivery fee</dt>
                    <dd className="tabular-nums">{formatCurrency(order.deliveryFee)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-[#111827]">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
                  </div>
                </dl>
              </div>
            </section>

            <section className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-base font-semibold text-[#111827]">Kitchen status controls</h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Advance order workflow stage or cancel if items cannot be fulfilled.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  {KITCHEN_ACTIONS.map((action) => (
                    <Button
                      key={action.status}
                      variant={order.status === action.status ? 'secondary' : 'outline'}
                      disabled={
                        order.status === action.status ||
                        order.status === 'DELIVERED' ||
                        order.status === 'CANCELLED'
                      }
                      isLoading={updatingStatus === action.status}
                      onClick={() => void handleStatusUpdate(action.status)}
                    >
                      {action.label}
                    </Button>
                  ))}

                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <Button
                      variant="danger"
                      onClick={() => setCancelModalOpen(true)}
                      isLoading={updatingStatus === 'CANCELLED'}
                    >
                      Cancel order
                    </Button>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h3 className="text-sm font-semibold text-[#111827]">Customer & Drop-off</h3>
                <p className="mt-2 text-sm text-[#111827]">
                  {order.customer?.fullName ?? 'Customer'}
                  {order.customer?.phone ? ` · ${order.customer.phone}` : ''}
                </p>
                <p className="mt-2 text-sm text-[#6B7280]">
                  {order.deliveryAddressSnapshot.street}, {order.deliveryAddressSnapshot.city},{' '}
                  {order.deliveryAddressSnapshot.country}
                </p>
                {order.customerNote && (
                  <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-[#6B7280]">
                    Note: {order.customerNote}
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      <ConfirmationDialog
        isOpen={cancelModalOpen}
        title="Cancel Restaurant Order?"
        description={`Cancel order ${order?.orderNumber ?? ''}? This notifies the customer and cannot be undone.`}
        confirmLabel="Cancel order"
        variant="danger"
        isLoading={updatingStatus === 'CANCELLED'}
        onConfirm={() => void handleStatusUpdate('CANCELLED')}
        onCancel={() => setCancelModalOpen(false)}
      />
    </RestaurantShell>
  );
}
