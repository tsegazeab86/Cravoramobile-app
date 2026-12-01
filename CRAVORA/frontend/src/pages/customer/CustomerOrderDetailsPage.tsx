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
import { CustomerShell, OrderTrackingTimeline } from '@/components/customer';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { orderService } from '@/services/api';
import { formatCurrency, formatDateTime } from '@/utils';

export function CustomerOrderDetailsPage() {
  const { orderId = '' } = useParams();

  const orderQuery = useAsyncData(
    async () => {
      const res = await orderService.getOrderById(orderId);
      return res.data;
    },
    [orderId],
    Boolean(orderId)
  );

  const order = orderQuery.data;

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: APP_ROUTES.CUSTOMER_DASHBOARD },
        { label: 'Orders', to: APP_ROUTES.CUSTOMER_ORDERS },
        { label: order?.orderNumber ?? 'Order Details' },
      ]}
    >
      <PageHeader
        title={order ? `Order ${order.orderNumber}` : 'Order Details'}
        description={
          order
            ? `Placed on ${formatDateTime(order.createdAt)} · ${order.restaurant?.name ?? ''}`
            : 'Inspect itemized receipt and live delivery progress.'
        }
        actions={
          <Link to={APP_ROUTES.CUSTOMER_ORDERS}>
            <Button variant="outline" size="sm">
              Back to orders
            </Button>
          </Link>
        }
      />

      <div className="mt-6">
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
            description="No order matched that reference."
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Live Tracking Timeline */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h2 className="text-base font-semibold text-[#111827]">Order tracking</h2>
                <StatusBadge
                  label={order.status.replace(/_/g, ' ')}
                  tone={getStatusTone(order.status)}
                />
              </div>
              <div className="mt-5">
                <OrderTrackingTimeline
                  currentStatus={order.status}
                  history={order.statusHistory}
                />
              </div>
            </section>

            {/* Items, Address, and Payment Breakdown */}
            <section className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-base font-semibold text-[#111827]">Items ordered</h2>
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
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#16A34A]">
                      <dt>Discount</dt>
                      <dd className="tabular-nums">-{formatCurrency(order.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-[#111827]">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
                  </div>
                </dl>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-[#111827]">Delivery address</h3>
                  <p className="mt-2 text-sm text-[#6B7280]">
                    {order.deliveryAddressSnapshot.street}
                    <br />
                    {order.deliveryAddressSnapshot.city}, {order.deliveryAddressSnapshot.country}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-[#111827]">Payment</h3>
                  <div className="mt-2 flex items-center gap-2">
                    <StatusBadge
                      label={order.paymentStatus}
                      tone={getStatusTone(order.paymentStatus)}
                    />
                    {order.payment?.method && (
                      <span className="text-xs text-[#6B7280]">
                        {order.payment.method.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
