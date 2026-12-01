import { useMemo, useState } from 'react';
import { Clock, MapPin, Phone, ShoppingBag, Star, Store } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  EmptyState,
  ErrorState,
  FoodCard,
  SearchInput,
  SkeletonLoader,
  StatusBadge,
} from '@/components/common';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useCart } from '@/hooks';
import { menuService, restaurantService } from '@/services/api';
import { cn, formatCurrency } from '@/utils';

export function RestaurantDetailsPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { cart, itemCount, subtotal, addItem } = useCart();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [foodSearch, setFoodSearch] = useState('');
  const [coverError, setCoverError] = useState(false);

  const restaurantQuery = useAsyncData(
    async () => {
      const res = await restaurantService.getRestaurantBySlug(slug);
      return res.data;
    },
    [slug],
    Boolean(slug)
  );

  const restaurant = restaurantQuery.data;

  const menuQuery = useAsyncData(
    async () => {
      if (!restaurant) return [];
      const res = await menuService.listMenuItems({ restaurantId: restaurant.id });
      return res.data;
    },
    [restaurant?.id],
    Boolean(restaurant?.id)
  );

  const menuItems = useMemo(() => menuQuery.data ?? [], [menuQuery.data]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    menuItems.forEach((item) => {
      if (item.category) {
        map.set(item.category.id, item.category.name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const query = foodSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategoryId === 'ALL' || item.categoryId === selectedCategoryId;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.description ?? '').toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [menuItems, selectedCategoryId, foodSearch]);

  if (restaurantQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonLoader variant="card" count={3} />
      </div>
    );
  }

  if (restaurantQuery.error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Restaurant details unavailable"
          message={restaurantQuery.error.message}
          onRetry={() => void restaurantQuery.refetch()}
        />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState
          title="Restaurant not found"
          description="The requested restaurant could not be found."
          actionLabel="Back to restaurants"
          onAction={() => navigate(APP_ROUTES.RESTAURANTS)}
        />
      </div>
    );
  }

  const showCoverFallback = !restaurant.coverImage || coverError;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Restaurant Cover & Info Header */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="aspect-[21/7] max-h-72 w-full bg-gray-100">
          {showCoverFallback ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <Store className="h-10 w-10 text-[#6B7280]" aria-hidden="true" />
              <span className="mt-2 text-sm font-medium text-[#6B7280]">
                {restaurant.name}
              </span>
            </div>
          ) : (
            <img
              src={restaurant.coverImage ?? ''}
              alt={`${restaurant.name} storefront`}
              referrerPolicy="no-referrer"
              onError={() => setCoverError(true)}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                  {restaurant.name}
                </h1>
                <StatusBadge
                  label={restaurant.isActive ? 'Open for orders' : 'Closed'}
                  tone={restaurant.isActive ? 'success' : 'danger'}
                />
              </div>
              {restaurant.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B7280]">
                  {restaurant.description}
                </p>
              )}
            </div>

            <Link to={APP_ROUTES.CUSTOMER_CART} className="shrink-0">
              <Button variant="secondary" leftIcon={<ShoppingBag className="h-4 w-4" />}>
                Cart ({itemCount}) · {formatCurrency(subtotal)}
              </Button>
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-gray-100 pt-4 text-sm text-[#6B7280] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
              <Star className="h-4 w-4 fill-[#F97316] text-[#F97316]" aria-hidden="true" />
              {restaurant.averageRating != null ? restaurant.averageRating.toFixed(1) : 'New'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {restaurant.openingTime} – {restaurant.closingTime}
            </span>
            {restaurant.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {restaurant.address.street}, {restaurant.address.city}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {restaurant.phone}
            </span>
          </div>
        </div>
      </section>

      {/* Menu Controls & Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('ALL')}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  selectedCategoryId === 'ALL'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#111827]'
                )}
              >
                All items
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    selectedCategoryId === cat.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-64">
              <SearchInput
                value={foodSearch}
                onChange={setFoodSearch}
                placeholder="Search menu items..."
                ariaLabel="Search menu items"
              />
            </div>
          </div>

          <div className="mt-6">
            {menuQuery.isLoading ? (
              <SkeletonLoader variant="card" count={4} />
            ) : menuQuery.error ? (
              <ErrorState
                title="Menu unavailable"
                message={menuQuery.error.message}
                onRetry={() => void menuQuery.refetch()}
              />
            ) : filteredItems.length === 0 ? (
              <EmptyState
                title="No menu items found"
                description="This restaurant has no matching menu items yet."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {filteredItems.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    onAddToCart={() =>
                      addItem(
                        {
                          id: restaurant.id,
                          name: restaurant.name,
                          slug: restaurant.slug,
                          deliveryFee: restaurant.deliveryFee ?? 0,
                        },
                        item
                      )
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Active Cart Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-[#111827]">Your order</h2>
            {cart.items.length === 0 ? (
              <p className="mt-3 text-sm text-[#6B7280]">
                Your cart is empty. Add dishes from this menu to begin an order.
              </p>
            ) : (
              <>
                {cart.restaurantName && (
                  <p className="mt-1 text-xs font-medium text-[#6B7280]">
                    From {cart.restaurantName}
                  </p>
                )}
                <ul className="mt-4 divide-y divide-gray-100">
                  {cart.items.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <span className="truncate text-[#111827]">
                        <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                        {item.menuItem.name}
                      </span>
                      <span className="font-medium text-[#111827] tabular-nums shrink-0">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-gray-200 pt-4 text-sm">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#111827] tabular-nums">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                </div>
                <div className="mt-5">
                  <Link to={APP_ROUTES.CUSTOMER_CART}>
                    <Button variant="primary" fullWidth>
                      Review cart &amp; checkout
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
