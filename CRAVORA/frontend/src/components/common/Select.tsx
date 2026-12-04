import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, error, helperText, options, placeholder, id, className, required, ...props },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="mb-1.5 block text-sm font-medium text-[#111827] dark:text-[#F9FAFB]"
          >
            {label}
            {required && <span className="ml-1 text-[#DC2626]">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'min-h-[44px] w-full appearance-none rounded-lg border bg-white px-3.5 py-2 pr-9 text-sm text-[#111827] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 dark:bg-[#0D1117] dark:text-[#F9FAFB]',
              error
                ? 'border-[#DC2626] focus:border-[#DC2626]'
                : 'border-gray-300 focus:border-[#F97316] dark:border-white/15 dark:focus:border-[#F97316]',
              props.disabled && 'cursor-not-allowed bg-gray-100 text-[#6B7280] dark:bg-white/5 dark:text-[#9CA3AF]',
              className
            )}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]"
            aria-hidden="true"
          />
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

Select.displayName = 'Select';
