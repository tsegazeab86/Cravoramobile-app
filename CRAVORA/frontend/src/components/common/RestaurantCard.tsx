import { useState } from 'react';
import { Clock, Star, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Restaurant } from '@/types';
import { formatCurrency } from '@/utils';
import { StatusBadge } from './StatusBadge';

export interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageSrc = restaurant.coverImage || restaurant.logo;
  const showFallback = !imageSrc || imageError;

  return (
    <Link
      to={`/restaurants/${restaurant.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        {showFallback ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4 text-center">
            <Store className="h-8 w-8 text-[#6B7280]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-[#111827] line-clamp-1">
              {restaurant.name}
            </span>
          </div>
        ) : (
          <img
            src={imageSrc}
            alt={restaurant.name}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold text-[#111827] group-hover:text-[#F97316] transition-colors line-clamp-1">
              {restaurant.name}
            </h3>
            <StatusBadge
              label={restaurant.isActive ? 'Open' : 'Closed'}
              tone={restaurant.isActive ? 'success' : 'neutral'}
            />
          </div>

          <p className="mt-1 text-xs font-medium text-[#6B7280]">
            {restaurant.category?.name ?? 'Restaurant'}
            {restaurant.address?.city ? ` · ${restaurant.address.city}` : ''}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-gray-100 pt-3 text-xs text-[#6B7280] tabular-nums">
          <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
            <Star className="h-3.5 w-3.5 fill-[#F97316] text-[#F97316]" aria-hidden="true" />
            {restaurant.averageRating != null ? restaurant.averageRating.toFixed(1) : 'New'}
            {typeof restaurant.reviewCount === 'number' && restaurant.reviewCount > 0
              ? ` (${restaurant.reviewCount})`
              : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {restaurant.estimatedDeliveryMinutes != null
              ? `${restaurant.estimatedDeliveryMinutes} min`
              : `${restaurant.openingTime}–${restaurant.closingTime}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {restaurant.deliveryFee != null
              ? restaurant.deliveryFee === 0
                ? 'Free delivery'
                : `${formatCurrency(restaurant.deliveryFee)} delivery`
              : 'Delivery calculated at checkout'}
          </span>
        </div>
      </div>
    </Link>
  );
}
