import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
  retryLabel = 'Try again',
}: ErrorStateProps) {
  return (
    <div
      className="savora-fade-up flex flex-col items-center justify-center rounded-xl border border-red-200/80 bg-gradient-to-b from-white to-red-50/25 px-6 py-10 text-center shadow-xs transition-shadow duration-200 hover:shadow-sm dark:border-red-500/25 dark:from-[#171E2B] dark:to-red-950/20"
      role="alert"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] ring-4 ring-red-50/70 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/10">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3.5 text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-lg text-sm text-[#6B7280] dark:text-[#9CA3AF]">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button
            variant="outline"
            onClick={onRetry}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
