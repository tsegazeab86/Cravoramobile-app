import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftAdornment,
      rightAdornment,
      id,
      className,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-[#111827] dark:text-[#F9FAFB]"
          >
            {label}
            {required && <span className="ml-1 text-[#DC2626]">*</span>}
          </label>
        )}
        <div className="savora-input-wrap relative flex items-center">
          {leftAdornment && (
            <span className="pointer-events-none absolute left-3 text-[#6B7280] dark:text-[#9CA3AF]">
              {leftAdornment}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280]/80 shadow-2xs transition-all duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F97316]/15 dark:bg-[#0D1117] dark:text-[#F9FAFB] dark:placeholder:text-[#9CA3AF]/70',
              error
                ? 'border-[#DC2626] focus:border-[#DC2626] focus-visible:ring-[#DC2626]/15'
                : 'border-gray-300 hover:border-gray-400 focus:border-[#F97316] dark:border-white/15 dark:hover:border-white/30 dark:focus:border-[#F97316]',
              Boolean(leftAdornment) && 'pl-10',
              Boolean(rightAdornment) && 'pr-10',
              props.disabled && 'cursor-not-allowed bg-gray-100 text-[#6B7280] dark:bg-white/5 dark:text-[#9CA3AF]',
              className
            )}
            {...props}
          />
          {rightAdornment && (
            <span className="absolute right-3 flex items-center text-[#6B7280] dark:text-[#9CA3AF]">
              {rightAdornment}
            </span>
          )}
        </div>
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

Input.displayName = 'Input';
