import { cn } from '@/utils';

export interface SkeletonLoaderProps {
  variant?: 'card' | 'row' | 'text';
  count?: number;
  className?: string;
}

export function SkeletonLoader({
  variant = 'card',
  count = 3,
  className,
}: SkeletonLoaderProps) {
  const items = Array.from({ length: count });

  if (variant === 'row') {
    return (
      <div className={cn('space-y-3', className)} aria-hidden="true">
        {items.map((_, index) => (
          <div
            key={index}
            className="flex h-12 items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white px-4 shadow-2xs dark:border-white/10 dark:bg-[#171E2B]"
          >
            <div className="h-3.5 w-1/4 rounded savora-shimmer" />
            <div className="h-3.5 w-1/3 rounded savora-shimmer" />
            <div className="h-3.5 w-20 rounded savora-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={cn('space-y-2.5', className)} aria-hidden="true">
        {items.map((_, index) => (
          <div
            key={index}
            className="h-4 w-full rounded savora-shimmer last:w-2/3"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn('grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3', className)}
      aria-hidden="true"
    >
      {items.map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-white/10 dark:bg-[#171E2B]"
        >
          <div className="aspect-[4/3] w-full savora-shimmer" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-2/3 rounded savora-shimmer" />
            <div className="h-3.5 w-1/2 rounded savora-shimmer" />
            <div className="h-3.5 w-1/3 rounded savora-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
