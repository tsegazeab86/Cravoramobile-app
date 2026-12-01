import { useState } from 'react';
import { Clock, Plus, Utensils } from 'lucide-react';
import type { MenuItem } from '@/types';
import { formatCurrency } from '@/utils';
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
  addLabel = 'Add to cart',
}: FoodCardProps) {
  const [imageError, setImageError] = useState(false);
  const showFallback = !item.image || imageError;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        {showFallback ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4 text-center">
            <Utensils className="h-8 w-8 text-[#6B7280]" aria-hidden="true" />
            <span className="mt-2 text-sm font-medium text-[#111827] line-clamp-1">
              {item.name}
            </span>
          </div>
        ) : (
          <img
            src={item.image ?? ''}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-[#111827] line-clamp-1">
              {item.name}
            </h3>
            {!item.isAvailable && <StatusBadge label="Unavailable" tone="danger" />}
          </div>
          {item.restaurant?.name && (
            <p className="mt-0.5 text-xs font-medium text-[#6B7280]">
              {item.restaurant.name}
            </p>
          )}
          {item.description && (
            <p className="mt-2 text-sm text-[#6B7280] line-clamp-2">{item.description}</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <div>
            <p className="text-base font-bold text-[#111827] tabular-nums">
              {formatCurrency(item.price)}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#6B7280] tabular-nums">
              <Clock className="h-3 w-3" aria-hidden="true" />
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
              {addLabel}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
