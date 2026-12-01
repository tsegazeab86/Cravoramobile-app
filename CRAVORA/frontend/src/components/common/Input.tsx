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
            className="mb-1.5 block text-sm font-medium text-[#111827]"
          >
            {label}
            {required && <span className="ml-1 text-[#DC2626]">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftAdornment && (
            <span className="pointer-events-none absolute left-3 text-[#6B7280]">
              {leftAdornment}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280]/80 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30',
              error
                ? 'border-[#DC2626] focus:border-[#DC2626]'
                : 'border-gray-300 focus:border-[#F97316]',
              Boolean(leftAdornment) && 'pl-10',
              Boolean(rightAdornment) && 'pr-10',
              props.disabled && 'cursor-not-allowed bg-gray-100 text-[#6B7280]',
              className
            )}
            {...props}
          />
          {rightAdornment && (
            <span className="absolute right-3 flex items-center text-[#6B7280]">
              {rightAdornment}
            </span>
          )}
        </div>
        {error ? (
          <p className="mt-1.5 text-xs font-medium text-[#DC2626]" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="mt-1.5 text-xs text-[#6B7280]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
