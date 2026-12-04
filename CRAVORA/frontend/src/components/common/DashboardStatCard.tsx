import type { MouseEvent, ReactNode } from 'react';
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
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        'savora-card-hover savora-spotlight qb-glow-border group rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#171E2B]',
        className
      )}
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">{label}</p>
        {icon && (
          <span className="savora-icon-bounce flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-[#111827] group-hover:bg-orange-50 group-hover:text-[#F97316] dark:bg-white/10 dark:text-[#F9FAFB] dark:group-hover:bg-[#F97316]/20">
            {icon}
          </span>
        )}
      </div>
      <p className="relative z-10 mt-3 text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums">
        {value}
      </p>
      {helperText && (
        <p className="relative z-10 mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          {helperText}
        </p>
      )}
    </div>
  );
}
