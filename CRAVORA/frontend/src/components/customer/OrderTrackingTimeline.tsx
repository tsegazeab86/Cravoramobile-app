import { Check } from 'lucide-react';
import type { OrderStatus, OrderStatusHistoryEntry } from '@/types';
import { cn, formatDateTime } from '@/utils';

const TRACKING_STEPS: Array<{ status: OrderStatus; label: string; description: string }> = [
  { status: 'PENDING', label: 'Order placed', description: 'Waiting for kitchen confirmation.' },
  { status: 'CONFIRMED', label: 'Confirmed', description: 'Restaurant accepted your order.' },
  { status: 'PREPARING', label: 'Preparing', description: 'Kitchen is preparing your meal.' },
  {
    status: 'READY_FOR_PICKUP',
    label: 'Ready for pickup',
    description: 'Packed and waiting for courier pickup.',
  },
  {
    status: 'OUT_FOR_DELIVERY',
    label: 'Out for delivery',
    description: 'Rider is on the way to your address.',
  },
  { status: 'DELIVERED', label: 'Delivered', description: 'Order arrived at destination.' },
];

export interface OrderTrackingTimelineProps {
  currentStatus: OrderStatus;
  history?: OrderStatusHistoryEntry[];
}

export function OrderTrackingTimeline({
  currentStatus,
  history = [],
}: OrderTrackingTimelineProps) {
  if (currentStatus === 'CANCELLED') {
    const cancelEntry = history.find((item) => item.status === 'CANCELLED');
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-semibold text-[#DC2626]">Order cancelled</p>
        <p className="mt-1 text-xs text-[#6B7280]">
          {cancelEntry?.note || 'This order was cancelled before completion.'}
        </p>
        {cancelEntry && (
          <p className="mt-2 text-xs text-[#6B7280] tabular-nums">
            {formatDateTime(cancelEntry.createdAt)}
          </p>
        )}
      </div>
    );
  }

  const currentIndex = TRACKING_STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <ol className="space-y-4">
      {TRACKING_STEPS.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const matchedHistory = history.find((entry) => entry.status === step.status);

        return (
          <li key={step.status} className="flex items-start gap-3.5">
            <span
              className={cn(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                isCompleted
                  ? 'border-[#16A34A] bg-[#16A34A] text-white'
                  : 'border-gray-300 bg-white text-[#6B7280]'
              )}
              aria-hidden="true"
            >
              {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    isCurrent ? 'text-[#F97316]' : isCompleted ? 'text-[#111827]' : 'text-[#6B7280]'
                  )}
                >
                  {step.label}
                </p>
                {matchedHistory && (
                  <span className="text-xs text-[#6B7280] tabular-nums">
                    {formatDateTime(matchedHistory.createdAt)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                {matchedHistory?.note || step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
