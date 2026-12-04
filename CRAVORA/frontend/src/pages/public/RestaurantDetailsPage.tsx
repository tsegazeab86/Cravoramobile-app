import { useMemo, useState } from 'react';
import { Clock, MapPin, Phone, ShoppingBag, Star, Store } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  EmptyState,
  FoodCard,
  SearchInput,
  SkeletonLoader,
  StatusBadge,
} from '@/components/common';
import { APP_ROUTES } from '@/constants';
import {
  ETHIOPIAN_FEATURED_DISH,
  ETHIOPIAN_POPULAR_DISHES,
  ETHIOPIAN_RESTAURANTS,
} from '@/data/ethiopianCatalog';
import { useAsyncData, useCart } from '@/hooks';
import { menuService, restaurantService } from '@/services/api';
import { cn, formatCurrency } from '@/utils';

export function RestaurantDetailsPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { cart, itemCount, subtotal, addItem, openDrawer } = useCart();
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

  const showcaseRestaurant = useMemo(
    () => ETHIOPIAN_RESTAURANTS.find((item) => item.slug === slug) ?? null,
    [slug]
  );

  const restaurant = restaurantQuery.data ?? showcaseRestaurant;

  const menuQuery = useAsyncData(
    async () => {
      if (!restaurantQuery.data) return [];
      const res = await menuService.listMenuItems({ restaurantId: restaurantQuery.data.id });
      return res.data;
    },
    [restaurantQuery.data?.id],
    Boolean(restaurantQuery.data?.id)
  );

  const showcaseMenu = useMemo(() => {
    if (!restaurant) return [];
    const allShowcase = [ETHIOPIAN_FEATURED_DISH, ...ETHIOPIAN_POPULAR_DISHES];
    return allShowcase.filter((item) => item.restaurantId === restaurant.id);
  }, [restaurant]);

  const menuItems = useMemo(() => {
    if (restaurantQuery.data && menuQuery.data && menuQuery.data.length > 0) {
      return menuQuery.data;
    }
    return showcaseMenu;
  }, [restaurantQuery.data, menuQuery.data, showcaseMenu]);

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

  if (restaurantQuery.isLoading && !showcaseRestaurant) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonLoader variant="card" count={3} />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState
          title="Restaurant not found"
          description="The requested kitchen could not be found."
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
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#171E2B]">
        <div className="aspect-[21/7] max-h-72 w-full bg-gray-100 dark:bg-[#0D1117]">
          {showCoverFallback ? (
            <div className="savora-fallback-pattern flex h-full w-full flex-col items-center justify-center">
              <Store className="h-10 w-10 text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true" />
              <span className="mt-2 text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">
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
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-3xl">
                  {restaurant.name}
                </h1>
                <StatusBadge
                  label={restaurant.isActive ? 'Open for orders' : 'Closed'}
                  tone={restaurant.isActive ? 'success' : 'danger'}
                />
              </div>
              {restaurant.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                  {restaurant.description}
                </p>
              )}
            </div>

            <Button
              variant="secondary"
              leftIcon={<ShoppingBag className="h-4 w-4 text-[#F97316]" />}
              onClick={openDrawer}
            >
              Cart ({itemCount}) · {formatCurrency(subtotal)}
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-gray-100 pt-4 text-sm text-[#6B7280] dark:border-white/10 dark:text-[#9CA3AF] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F9FAFB]">
              <Star className="h-4 w-4 fill-[#D6A756] text-[#D6A756]" aria-hidden="true" />
              {restaurant.averageRating != null ? restaurant.averageRating.toFixed(1) : 'New'}
              {typeof restaurant.reviewCount === 'number' && restaurant.reviewCount > 0
                ? ` (${restaurant.reviewCount})`
                : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
              {restaurant.openingTime} – {restaurant.closingTime}
            </span>
            {restaurant.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                {restaurant.address.street}, {restaurant.address.city}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
              {restaurant.phone}
            </span>
          </div>
        </div>
      </section>

      {/* Menu Controls & Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-gray-100 p-1 dark:bg-[#171E2B]">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('ALL')}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  selectedCategoryId === 'ALL'
                    ? 'bg-white text-[#111827] shadow-xs dark:bg-[#F97316] dark:text-white'
                    : 'text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]'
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
                      ? 'bg-white text-[#111827] shadow-xs dark:bg-[#F97316] dark:text-white'
                      : 'text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]'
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
            {menuQuery.isLoading && showcaseMenu.length === 0 ? (
              <SkeletonLoader variant="card" count={4} />
            ) : filteredItems.length === 0 ? (
              <EmptyState
                title="No menu items found"
                description="This kitchen has no matching menu items for your search."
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
                          deliveryFee: restaurant.deliveryFee ?? 75,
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
          <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]">
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">Your order</h2>
            {cart.items.length === 0 ? (
              <p className="mt-3 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                Your cart is empty. Add dishes from this kitchen to begin an order.
              </p>
            ) : (
              <>
                {cart.restaurantName && (
                  <p className="mt-1 text-xs font-medium text-[#D6A756]">
                    From {cart.restaurantName}
                  </p>
                )}
                <ul className="mt-4 divide-y divide-gray-100 dark:divide-white/10">
                  {cart.items.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <span className="truncate text-[#111827] dark:text-[#F9FAFB]">
                        <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                        {item.menuItem.name}
                      </span>
                      <span className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums shrink-0">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-gray-200 pt-4 text-sm dark:border-white/10">
                  <div className="flex justify-between text-[#6B7280] dark:text-[#9CA3AF]">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <Button variant="primary" fullWidth onClick={openDrawer}>
                    Open Cart Drawer
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => navigate(APP_ROUTES.CUSTOMER_CHECKOUT)}
                  >
                    Proceed to Checkout
                  </Button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
