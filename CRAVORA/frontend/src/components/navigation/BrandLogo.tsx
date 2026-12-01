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
        'inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]',
        className
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className="h-8 w-8 shrink-0"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={inverted ? '#FFFFFF' : '#111827'}
        />
        <path
          d="M32 16C23.163 16 16 23.163 16 32C16 40.837 23.163 48 32 48C37.658 48 42.629 45.063 45.479 40.625L39.61 36.854C37.98 39.354 35.182 41 32 41C27.029 41 23 36.971 23 32C23 27.029 27.029 23 32 23C35.182 23 37.98 24.646 39.61 27.146L45.479 23.375C42.629 18.937 37.658 16 32 16Z"
          fill="#F97316"
        />
        <circle cx="44" cy="32" r="4" fill={inverted ? '#111827' : '#FFFFFF'} />
      </svg>
      {!compact && (
        <span
          className={cn(
            'font-[var(--font-display)] text-lg font-extrabold tracking-tight',
            inverted ? 'text-white' : 'text-[#111827]'
          )}
        >
          CRAVORA
        </span>
      )}
    </Link>
  );
}
