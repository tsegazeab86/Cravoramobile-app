import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, EmptyState, PageHeader } from '@/components/common';
import { CustomerShell } from '@/components/customer';
import { APP_ROUTES } from '@/constants';
import { useCart } from '@/hooks';
import { formatCurrency } from '@/utils';

export function CartPage() {
  const navigate = useNavigate();
  const { cart, subtotal, total, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: APP_ROUTES.CUSTOMER_DASHBOARD },
        { label: 'Shopping Cart' },
      ]}
    >
      <PageHeader
        title="Shopping Cart"
        description={
          cart.restaurantName
            ? `Active order from ${cart.restaurantName}`
            : 'Review selected menu items before checkout.'
        }
        actions={
          cart.items.length > 0 ? (
            <Button variant="outline" size="sm" onClick={clearCart}>
              Clear cart
            </Button>
          ) : undefined
        }
      />

      <div className="mt-6">
        {cart.items.length === 0 ? (
          <EmptyState
            title="Your shopping cart is empty"
            description="Browse partner restaurants to add fresh dishes to your cart."
            icon={<ShoppingBag className="h-5 w-5" />}
            actionLabel="Browse restaurants"
            onAction={() => navigate(APP_ROUTES.RESTAURANTS)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-[#171E2B]">
                {cart.items.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {item.menuItem.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                        {formatCurrency(item.unitPrice)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-[#0D1117]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.menuItem.name}`}
                          onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          className="inline-flex h-9 w-9 items-center justify-center text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.menuItem.name}`}
                          onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                          className="inline-flex h-9 w-9 items-center justify-center text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="w-24 text-right text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Remove ${item.menuItem.name}`}
                        onClick={() => removeItem(item.menuItemId)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-red-50 hover:text-[#DC2626] dark:text-[#9CA3AF] dark:hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]">
                <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Order summary
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Subtotal</dt>
                    <dd className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      {formatCurrency(subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Delivery fee</dt>
                    <dd className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      {cart.deliveryFee === 0 ? 'Free' : formatCurrency(cart.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-[#111827] dark:border-white/10 dark:text-[#F9FAFB]">
                    <dt>Total</dt>
                    <dd className="text-[#F97316] tabular-nums">{formatCurrency(total)}</dd>
                  </div>
                </dl>

                <div className="mt-6 space-y-2.5">
                  <Link to={APP_ROUTES.CUSTOMER_CHECKOUT}>
                    <Button variant="primary" fullWidth>
                      Proceed to checkout
                    </Button>
                  </Link>
                  {cart.restaurantSlug && (
                    <Link to={`/restaurants/${cart.restaurantSlug}`}>
                      <Button variant="outline" fullWidth>
                        Add more items
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
