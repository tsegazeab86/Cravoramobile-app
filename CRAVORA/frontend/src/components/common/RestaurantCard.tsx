import { useState, type MouseEvent } from 'react';
import { ArrowRight, Clock, Star, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks';
import type { Restaurant } from '@/types';
import { formatCurrency } from '@/utils';
import { StatusBadge } from './StatusBadge';

export interface RestaurantCardProps {
  restaurant: Restaurant;
  deliveryWindow?: string;
}

export function RestaurantCard({ restaurant, deliveryWindow }: RestaurantCardProps) {
  const [imageError, setImageError] = useState(false);
  const { t } = useLanguage();
  const imageSrc = restaurant.coverImage || restaurant.logo;
  const showFallback = !imageSrc || imageError;

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${(-y * 4.5).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x * 4.5).toFixed(2)}deg`);
  };

  const handleMouseLeave = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  const etaText =
    deliveryWindow ??
    (restaurant.estimatedDeliveryMinutes != null
      ? `${restaurant.estimatedDeliveryMinutes} min`
      : `${restaurant.openingTime}–${restaurant.closingTime}`);

  return (
    <Link
      to={`/restaurants/${restaurant.slug}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="qb-tilt-card qb-glow-border savora-card-shine group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#171E2B]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-[#0D1117]">
        {showFallback ? (
          <div className="savora-fallback-pattern flex h-full w-full flex-col items-center justify-center px-4 text-center">
            <span className="savora-icon-bounce flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 text-[#6B7280] shadow-xs group-hover:text-[#F97316] dark:bg-[#171E2B] dark:text-[#9CA3AF]">
              <Store className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="mt-2.5 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] line-clamp-1">
              {restaurant.name}
            </span>
          </div>
        ) : (
          <>
            <img
              src={imageSrc}
              alt={restaurant.name}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="savora-image-zoom h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1117]/75 via-[#0D1117]/15 to-transparent opacity-70 transition-opacity duration-200 group-hover:opacity-95"
            />
            <div className="absolute right-3 top-3 z-10">
              <StatusBadge
                label={restaurant.isActive ? 'Open' : 'Closed'}
                tone={restaurant.isActive ? 'success' : 'neutral'}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-[#111827] transition-colors group-hover:text-[#F97316] dark:text-[#F9FAFB] line-clamp-1">
              {restaurant.name}
            </h3>
            {showFallback && (
              <StatusBadge
                label={restaurant.isActive ? 'Open' : 'Closed'}
                tone={restaurant.isActive ? 'success' : 'neutral'}
              />
            )}
          </div>

          <p className="mt-1 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            {restaurant.category?.name ?? 'Ethiopian Kitchen'}
            {restaurant.address?.city ? ` · ${restaurant.address.city}` : ''}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-gray-100 pt-3 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#111827] dark:text-[#F9FAFB]">
              <Star className="h-3.5 w-3.5 fill-[#D6A756] text-[#D6A756]" aria-hidden="true" />
              {restaurant.averageRating != null ? restaurant.averageRating.toFixed(1) : 'New'}
              {typeof restaurant.reviewCount === 'number' && restaurant.reviewCount > 0
                ? ` (${restaurant.reviewCount})`
                : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
              {etaText}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {restaurant.deliveryFee != null
                ? restaurant.deliveryFee === 0
                  ? 'Free delivery'
                  : `${formatCurrency(restaurant.deliveryFee)} delivery`
                : 'ETB calculated at checkout'}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-[#F97316]">
            <span>{t('exploreMenu')}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
