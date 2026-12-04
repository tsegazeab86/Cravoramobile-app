import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="savora-fade-up flex flex-col items-center justify-center rounded-xl border border-gray-200/90 bg-gradient-to-b from-white to-gray-50/40 px-6 py-12 text-center shadow-xs transition-shadow duration-200 hover:shadow-sm dark:border-white/10 dark:from-[#171E2B] dark:to-[#0D1117]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-[#6B7280] ring-4 ring-gray-100/70 dark:bg-white/10 dark:text-[#9CA3AF] dark:ring-white/5">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[#6B7280] dark:text-[#9CA3AF]">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
