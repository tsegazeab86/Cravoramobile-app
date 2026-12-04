import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { cn } from '@/utils';

export interface BrandLogoProps {
  to?: string;
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  to = APP_ROUTES.HOME,
  inverted = false,
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]',
        className
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          className={
            inverted
              ? 'fill-white'
              : 'fill-[#111827] dark:fill-[#171E2B] dark:stroke-white/15'
          }
        />
        <path
          d="M32 14C22.06 14 14 21.84 14 31.5C14 37.3 16.91 42.44 21.42 45.64L24.5 50H39.5L42.58 45.64C47.09 42.44 50 37.3 50 31.5C50 21.84 41.94 14 32 14Z"
          stroke="#F97316"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M23 32H41"
          stroke="#D6A756"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="24" r="3.5" fill="#F97316" />
      </svg>
      {!compact && (
        <span
          className={cn(
            'font-[var(--font-display)] text-lg font-extrabold tracking-tight',
            inverted ? 'text-white' : 'text-[#111827] dark:text-[#F9FAFB]'
          )}
        >
          Quick<span className="text-[#F97316]">Bite</span>
        </span>
      )}
    </Link>
  );
}
