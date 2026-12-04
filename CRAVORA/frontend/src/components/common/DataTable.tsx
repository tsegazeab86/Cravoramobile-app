import type { ReactNode } from 'react';
import type { ApiErrorPayload } from '@/types';
import { cn } from '@/utils';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { SkeletonLoader } from './SkeletonLoader';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  error?: ApiErrorPayload | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = 'No records available',
  emptyDescription = 'Records will appear here once backend data is available.',
  emptyActionLabel,
  onEmptyAction,
}: DataTableProps<T>) {
  if (isLoading) {
    return <SkeletonLoader variant="row" count={4} />;
  }

  if (error) {
    return (
      <ErrorState
        title={error.isIntegrationPending ? 'Backend API integration pending' : 'Failed to load records'}
        message={error.message}
        onRetry={onRetry}
      />
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#171E2B]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-white/10">
          <thead className="bg-gray-50 dark:bg-[#0D1117]/70">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-4 py-3 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] whitespace-nowrap',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-white/10 dark:bg-[#171E2B]">
            {data.map((row) => (
              <tr
                key={rowKey(row)}
                className="transition-colors duration-100 hover:bg-gray-50/70 dark:hover:bg-white/5"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3.5 text-[#111827] dark:text-[#F9FAFB] align-middle',
                      col.align === 'right' && 'text-right tabular-nums',
                      col.className
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
