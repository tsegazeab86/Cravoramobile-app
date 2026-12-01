import { useState, type FormEvent } from 'react';
import { ArrowRight, Clock, ShieldCheck, Truck, Utensils } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND_IMAGES } from '@/assets/images';
import {
  Button,
  EmptyState,
  ErrorState,
  FoodCard,
  RestaurantCard,
  SearchInput,
  SkeletonLoader,
} from '@/components/common';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useCart } from '@/hooks';
import { menuService, restaurantService } from '@/services/api';

const PLATFORM_PILLARS = [
  {
    icon: Clock,
    title: 'Clear kitchen prep times',
    description:
      'Every menu item tracks estimated preparation time and live availability directly from partner kitchens.',
  },
  {
    icon: Truck,
    title: 'Single-restaurant cart integrity',
    description:
      'Orders stay scoped to one kitchen at a time so food arrives hot, fresh, and directly routed by local riders.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent order tracking',
    description:
      'Follow every stage from kitchen confirmation to courier handoff with itemized pricing and verified reviews.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [heroSearch, setHeroSearch] = useState('');

  const categoriesQuery = useAsyncData(async () => {
    const res = await menuService.listFoodCategories();
    return res.data;
  }, []);

  const restaurantsQuery = useAsyncData(async () => {
    const res = await restaurantService.listRestaurants({ limit: 6, sort: 'featured' });
    return res.data.items;
  }, []);

  const popularDishesQuery = useAsyncData(async () => {
    const res = await menuService.listPopularDishes(6);
    return res.data;
  }, []);

  const handleHeroSearch = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(
      trimmed
        ? `${APP_ROUTES.RESTAURANTS}?q=${encodeURIComponent(trimmed)}`
        : APP_ROUTES.RESTAURANTS
    );
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold text-[#F97316]">
              Neighborhood kitchens, delivered
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#111827] sm:text-5xl">
              Fresh meals from local restaurants to your door.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6B7280] sm:text-lg">
              Discover independent kitchens, customize your order with clear pricing, and track
              every delivery step in real time.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <SearchInput
                  value={heroSearch}
                  onChange={setHeroSearch}
                  placeholder="Search restaurants, cuisines, or dishes..."
                  ariaLabel="Search restaurants, cuisines, or dishes"
                  onSubmit={() => handleHeroSearch()}
                />
              </div>
              <Button type="submit" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Find food
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-[#6B7280]">
              <Link
                to={APP_ROUTES.RESTAURANTS}
                className="font-semibold text-[#111827] hover:text-[#F97316] transition-colors"
              >
                Browse all restaurants
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                to={APP_ROUTES.REGISTER}
                className="font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
              <img
                src={BRAND_IMAGES.heroCulinarySpread}
                alt="Freshly plated artisan flatbread, seared salmon bowl, and roasted seasonal vegetables on a stone dining table"
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
              Explore food categories
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Filter kitchens by culinary style and meal category.
            </p>
          </div>
          <Link
            to={APP_ROUTES.RESTAURANTS}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] hover:text-[#EA580C]"
          >
            <span>View directory</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {categoriesQuery.isLoading ? (
            <SkeletonLoader variant="row" count={3} />
          ) : categoriesQuery.error ? (
            <ErrorState
              title="Food categories unavailable"
              message={categoriesQuery.error.message}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : !categoriesQuery.data || categoriesQuery.data.length === 0 ? (
            <EmptyState
              title="No food categories loaded yet"
              description="Food categories will appear here once the backend API is connected and categories are published."
              icon={<Utensils className="h-5 w-5" />}
              actionLabel="Browse restaurants"
              onAction={() => navigate(APP_ROUTES.RESTAURANTS)}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categoriesQuery.data.map((category) => (
                <Link
                  key={category.id}
                  to={`${APP_ROUTES.RESTAURANTS}?category=${encodeURIComponent(category.slug)}`}
                  className="flex flex-col items-start justify-between rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#F97316] hover:bg-orange-50/30"
                >
                  <span className="text-sm font-semibold text-[#111827]">
                    {category.name}
                  </span>
                  {category.description && (
                    <span className="mt-1 text-xs text-[#6B7280] line-clamp-2">
                      {category.description}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Restaurants Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
              Featured restaurants
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Approved partner kitchens currently accepting orders.
            </p>
          </div>
          <Link
            to={APP_ROUTES.RESTAURANTS}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] hover:text-[#EA580C]"
          >
            <span>All restaurants</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {restaurantsQuery.isLoading ? (
            <SkeletonLoader variant="card" count={3} />
          ) : restaurantsQuery.error ? (
            <ErrorState
              title="Featured restaurants unavailable"
              message={restaurantsQuery.error.message}
              onRetry={() => void restaurantsQuery.refetch()}
            />
          ) : !restaurantsQuery.data || restaurantsQuery.data.length === 0 ? (
            <EmptyState
              title="No featured restaurants yet"
              description="Live restaurant listings will appear once the verified backend API is running."
              actionLabel="Go to restaurants directory"
              onAction={() => navigate(APP_ROUTES.RESTAURANTS)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {restaurantsQuery.data.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Dishes Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
            Popular dishes
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Frequently ordered dishes across local partner menus.
          </p>
        </div>

        <div className="mt-6">
          {popularDishesQuery.isLoading ? (
            <SkeletonLoader variant="card" count={3} />
          ) : popularDishesQuery.error ? (
            <ErrorState
              title="Popular dishes unavailable"
              message={popularDishesQuery.error.message}
              onRetry={() => void popularDishesQuery.refetch()}
            />
          ) : !popularDishesQuery.data || popularDishesQuery.data.length === 0 ? (
            <EmptyState
              title="No popular dishes loaded yet"
              description="Popular menu items from connected kitchens will appear here once backend APIs are active."
              icon={<Utensils className="h-5 w-5" />}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popularDishesQuery.data.map((dish) => (
                <FoodCard
                  key={dish.id}
                  item={dish}
                  onAddToCart={
                    dish.restaurant
                      ? () =>
                          addItem(
                            {
                              id: dish.restaurant!.id,
                              name: dish.restaurant!.name,
                              slug: dish.restaurant!.slug,
                              deliveryFee: 0,
                            },
                            dish
                          )
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promotional / Partner Kitchen Banner */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-gray-200 bg-[#111827] text-white lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
            <p className="text-sm font-semibold text-[#F97316]">
              Built for local kitchens &amp; couriers
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              From prep counter to doorstep with zero guesswork.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-300 sm:text-base">
              Restaurants manage live menus and incoming orders in one workspace while riders
              receive clear pickup and drop-off dispatches.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={APP_ROUTES.RESTAURANTS}>
                <Button variant="primary">Order now</Button>
              </Link>
              <Link to={APP_ROUTES.ABOUT}>
                <Button
                  variant="outline"
                  className="border-gray-700 bg-transparent text-white hover:bg-gray-800"
                >
                  Learn how it works
                </Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <img
              src={BRAND_IMAGES.promoFreshDelivery}
              alt="Freshly packaged takeout orders ready on a restaurant pickup counter"
              referrerPolicy="no-referrer"
              className="h-full min-h-[240px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Why Choose CRAVORA Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              Why choose CRAVORA
            </h2>
            <p className="mt-2 text-sm text-[#6B7280] sm:text-base">
              Designed for clarity across ordering, kitchen fulfillment, and last-mile delivery.
            </p>

            <div className="mt-8 space-y-6">
              {PLATFORM_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#F97316]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#111827]">{pillar.title}</h3>
                      <p className="mt-1 text-sm text-[#6B7280]">{pillar.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <img
                src={BRAND_IMAGES.dishArtisanBurger}
                alt="Gourmet brioche cheeseburger with herb fries plated cleanly"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <img
                src={BRAND_IMAGES.dishWoodfiredPizza}
                alt="Wood-fired Neapolitan margherita pizza with fresh basil"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
