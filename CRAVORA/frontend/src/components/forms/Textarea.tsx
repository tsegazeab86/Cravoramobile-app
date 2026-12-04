import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, id, className, required, rows = 3, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-[#111827] dark:text-[#F9FAFB]"
          >
            {label}
            {required && <span className="ml-1 text-[#DC2626]">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280]/80 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 dark:bg-[#0D1117] dark:text-[#F9FAFB] dark:placeholder:text-[#9CA3AF]/70',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-gray-300 focus:border-[#F97316] dark:border-white/15 dark:focus:border-[#F97316]',
            props.disabled &&
              'cursor-not-allowed bg-gray-100 text-[#6B7280] dark:bg-white/5 dark:text-[#9CA3AF]',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="mt-1.5 text-xs font-medium text-[#DC2626]" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="mt-1.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
