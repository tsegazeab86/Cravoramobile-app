import { useState, type MouseEvent } from 'react';
import { Clock, Heart, Plus, Utensils } from 'lucide-react';
import { useCart, useLanguage } from '@/hooks';
import type { MenuItem } from '@/types';
import { cn, formatCurrency } from '@/utils';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';

export interface FoodCardProps {
  item: MenuItem;
  onAddToCart?: (item: MenuItem) => void;
  addLabel?: string;
}

export function FoodCard({
  item,
  onAddToCart,
  addLabel,
}: FoodCardProps) {
  const [imageError, setImageError] = useState(false);
  const { isFavorite, toggleFavorite } = useCart();
  const { t } = useLanguage();
  const favorited = isFavorite(item.id);
  const showFallback = !item.image || imageError;

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      className="savora-card-hover savora-spotlight qb-glow-border group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#171E2B]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-[#0D1117]">
        {showFallback ? (
          <div className="savora-fallback-pattern flex h-full w-full flex-col items-center justify-center px-4 text-center">
            <span className="savora-icon-bounce flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 text-[#6B7280] shadow-xs group-hover:text-[#F97316] dark:bg-[#171E2B] dark:text-[#9CA3AF]">
              <Utensils className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="mt-2.5 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] line-clamp-1">
              {item.name}
            </span>
          </div>
        ) : (
          <>
            <img
              src={item.image ?? ''}
              alt={item.name}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="savora-image-zoom h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1117]/50 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            />
          </>
        )}

        {/* Favorite toggle button */}
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleFavorite(item.id);
          }}
          aria-label={favorited ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
          aria-pressed={favorited}
          className={cn(
            'absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer',
            favorited
              ? 'qb-heart-active border-[#F97316]/60 bg-[#F97316] text-white shadow-md'
              : 'border-white/25 bg-[#0D1117]/55 text-white hover:border-[#F97316]/60 hover:bg-[#0D1117]/80'
          )}
        >
          <Heart className={cn('h-4 w-4', favorited && 'fill-current')} aria-hidden="true" />
        </button>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-[#111827] transition-colors group-hover:text-[#F97316] dark:text-[#F9FAFB] line-clamp-1">
              {item.name}
            </h3>
            {!item.isAvailable && <StatusBadge label="Unavailable" tone="danger" />}
          </div>
          {item.restaurant?.name && (
            <p className="mt-0.5 text-xs font-semibold text-[#D6A756]">
              {item.restaurant.name}
            </p>
          )}
          {item.description && (
            <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF] line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-white/10">
          <div>
            <p className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
              {formatCurrency(item.price)}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
              <Clock className="h-3 w-3 text-[#F97316]" aria-hidden="true" />
              {item.preparationTime} min prep
            </p>
          </div>
          {onAddToCart && (
            <Button
              size="sm"
              variant="primary"
              disabled={!item.isAvailable}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => onAddToCart(item)}
            >
              {addLabel ?? t('addToCart')}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
