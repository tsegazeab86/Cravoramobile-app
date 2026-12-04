import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';
import { LoadingSpinner } from './LoadingSpinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'neon';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'savora-btn-gradient-slide savora-btn-shine text-white border border-transparent shadow-sm hover:shadow-[0_10px_22px_-8px_rgba(249,115,22,0.58)]',
  neon:
    'savora-btn-gradient-slide savora-btn-shine qb-btn-neon-pulse text-white border border-[#D6A756]/45',
  secondary:
    'savora-btn-shine bg-[#111827] text-white hover:bg-[#1F2937] border border-transparent shadow-sm dark:bg-[#1F2937] dark:border-white/15 dark:hover:bg-[#273449]',
  outline:
    'bg-white text-[#111827] border border-gray-300 shadow-2xs hover:bg-gray-50 hover:border-[#F97316]/60 dark:bg-[#171E2B] dark:text-[#F9FAFB] dark:border-white/15 dark:hover:bg-[#1F2937] dark:hover:border-[#F97316]/60',
  ghost:
    'bg-transparent text-[#111827] hover:bg-gray-100/90 border border-transparent dark:text-[#F9FAFB] dark:hover:bg-white/10',
  danger:
    'savora-btn-shine bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent shadow-sm hover:shadow-[0_10px_22px_-8px_rgba(220,38,38,0.45)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[42px] px-4.5 py-2 text-sm',
  lg: 'min-h-[48px] px-6 py-2.5 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'savora-btn-tactile inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? <LoadingSpinner size="sm" className="text-current" /> : leftIcon}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span className="savora-btn-arrow-icon inline-flex shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
