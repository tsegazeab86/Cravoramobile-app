import type { ReactNode } from 'react';
import { cn } from '@/utils';

export interface DashboardStatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon?: ReactNode;
  className?: string;
}

export function DashboardStatCard({
  label,
  value,
  helperText,
  icon,
  className,
}: DashboardStatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-gray-200 bg-white p-5',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-[#6B7280]">{label}</p>
        {icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-[#111827]">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
        {value}
      </p>
      {helperText && (
        <p className="mt-1 text-xs text-[#6B7280]">{helperText}</p>
      )}
    </div>
  );
}
