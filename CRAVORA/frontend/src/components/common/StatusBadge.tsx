import type { ReactNode } from 'react';
import { cn } from '@/utils';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'accent';

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-gray-100 text-[#111827] border-gray-200 dark:bg-white/10 dark:text-[#F9FAFB] dark:border-white/15',
  success:
    'bg-green-50 text-[#16A34A] border-green-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
  warning:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  danger:
    'bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  accent:
    'bg-orange-50 text-[#EA580C] border-orange-200 dark:bg-[#F97316]/15 dark:text-[#F97316] dark:border-[#F97316]/30',
};

export function StatusBadge({
  label,
  tone = 'neutral',
  icon,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
        TONE_CLASSES[tone],
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
}

export function getStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'DELIVERED':
    case 'COMPLETED':
    case 'AVAILABLE':
    case 'ACTIVE':
    case 'APPROVED':
      return 'success';
    case 'CANCELLED':
    case 'FAILED':
    case 'OFFLINE':
    case 'INACTIVE':
    case 'SUSPENDED':
      return 'danger';
    case 'PENDING':
    case 'UNASSIGNED':
    case 'CONFIRMED':
    case 'PREPARING':
    case 'BUSY':
      return 'warning';
    case 'READY_FOR_PICKUP':
    case 'OUT_FOR_DELIVERY':
    case 'ASSIGNED':
    case 'ACCEPTED':
    case 'PICKED_UP':
    case 'IN_TRANSIT':
      return 'accent';
    default:
      return 'neutral';
  }
}
