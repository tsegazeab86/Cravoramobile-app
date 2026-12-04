import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { useCart, useLanguage } from '@/hooks';
import { formatCurrency } from '@/utils';
import { Button } from './Button';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    itemCount,
    subtotal,
    total,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    closeDrawer();
    navigate(APP_ROUTES.CUSTOMER_CHECKOUT);
  };

  const handleViewFullCart = () => {
    closeDrawer();
    navigate(APP_ROUTES.CUSTOMER_CART);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickbite-cart-drawer-title"
    >
      <div
        className="savora-backdrop-in fixed inset-0 bg-[#0D1117]/60 backdrop-blur-xs"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="savora-scale-in relative z-10 flex h-full w-full max-w-md flex-col border-l border-gray-200 bg-white text-[#111827] shadow-2xl dark:border-white/10 dark:bg-[#171E2B] dark:text-[#F9FAFB]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#F97316] dark:bg-[#F97316]/15">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="quickbite-cart-drawer-title"
                className="text-base font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]"
              >
                {t('cartTitle')}
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
                {cart.restaurantName ? ` · ${cart.restaurantName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/10 dark:hover:text-[#F9FAFB] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-orange-200/70 bg-orange-50/70 text-[#F97316] dark:border-[#F97316]/25 dark:bg-[#F97316]/10">
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  className="h-10 w-10"
                  aria-hidden="true"
                >
                  <path
                    d="M14 34C14 43.941 22.059 52 32 52C41.941 52 50 43.941 50 34H14Z"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M22 25C22 21 25 21 25 17M32 25C32 21 35 21 35 17M42 25C42 21 45 21 45 17"
                    stroke="#D6A756"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 34H54"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h3 className="mt-5 text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                {t('cartEmptyTitle')}
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                {t('cartEmptyDesc')}
              </p>
              <Button
                variant="primary"
                size="sm"
                className="mt-6"
                onClick={() => {
                  closeDrawer();
                  navigate(APP_ROUTES.RESTAURANTS);
                }}
              >
                {t('browseAll')}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                  Single-kitchen order
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                >
                  Clear cart
                </button>
              </div>

              <ul className="divide-y divide-gray-200/80 dark:divide-white/10">
                {cart.items.map((item) => (
                  <li key={item.menuItemId} className="flex gap-3.5 py-4 first:pt-1">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100 dark:border-white/10 dark:bg-[#0D1117]">
                      {item.menuItem.image ? (
                        <img
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#F97316]">
                          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                          {item.menuItem.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(item.menuItemId)}
                          aria-label={`Remove ${item.menuItem.name}`}
                          className="text-[#6B7280] hover:text-[#DC2626] dark:text-[#9CA3AF] dark:hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-[#0D1117]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.menuItem.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center text-[#111827] hover:text-[#F97316] dark:text-[#F9FAFB] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.menuItem.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center text-[#111827] hover:text-[#F97316] dark:text-[#F9FAFB] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer totals */}
        {cart.items.length > 0 && (
          <div className="border-t border-gray-200 bg-gray-50/70 px-6 py-5 dark:border-white/10 dark:bg-[#0D1117]/60">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9CA3AF]">
                <span>{t('subtotal')}</span>
                <span className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9CA3AF]">
                <span>{t('deliveryFee')}</span>
                <span className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                  {cart.deliveryFee === 0 ? 'Free' : formatCurrency(cart.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 pt-2.5 text-base font-bold text-[#111827] dark:border-white/10 dark:text-[#F9FAFB]">
                <span>{t('total')}</span>
                <span className="text-[#F97316] tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="primary"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={handleCheckout}
              >
                {t('checkout')}
              </Button>
              <Button variant="outline" size="sm" fullWidth onClick={handleViewFullCart}>
                Review full cart
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
