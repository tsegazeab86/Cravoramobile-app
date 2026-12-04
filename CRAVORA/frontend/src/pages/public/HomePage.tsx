import { useMemo, useState, type FormEvent, type MouseEvent } from 'react';
import {
  ArrowRight,
  ChefHat,
  Clock,
  Flame,
  Plus,
  Route,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND_IMAGES } from '@/assets/images';
import {
  Button,
  FoodCard,
  RestaurantCard,
  SearchInput,
  SkeletonLoader,
} from '@/components/common';
import { APP_ROUTES } from '@/constants';
import {
  ETHIOPIAN_CATEGORIES,
  ETHIOPIAN_FEATURED_DISH,
  ETHIOPIAN_POPULAR_DISHES,
  ETHIOPIAN_RESTAURANTS,
  type FoodDealFilter,
} from '@/data/ethiopianCatalog';
import { useAsyncData, useCart, useLanguage, useScrollReveal } from '@/hooks';
import { menuService, restaurantService } from '@/services/api';
import { cn, formatCurrency } from '@/utils';

const FOOD_FILTERS: Array<{ id: FoodDealFilter; label: string; labelAm: string }> = [
  { id: 'chef_picks', label: 'Chef Picks', labelAm: 'የሼፍ ምርጫ' },
  { id: 'wats_injera', label: 'Wats & Injera', labelAm: 'ወጥ እና እንጀራ' },
  { id: 'tibs_kitfo', label: 'Tibs & Kitfo', labelAm: 'ጥብስ እና ክትፎ' },
  { id: 'under_500', label: 'Under 500 ETB', labelAm: 'ከ500 ብር በታች' },
];

export function HomePage() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { language, t } = useLanguage();
  const [heroSearch, setHeroSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FoodDealFilter>('chef_picks');

  const categoriesReveal = useScrollReveal();
  const restaurantsReveal = useScrollReveal();
  const dishesReveal = useScrollReveal();
  const portalsReveal = useScrollReveal();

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

  // Preserve live API records when connected, fall back seamlessly to curated Ethiopian showcase data
  const displayCategories = useMemo(() => {
    const liveCategories = categoriesQuery.data ?? [];
    if (liveCategories.length > 0) {
      return liveCategories.slice(0, 6).map((cat, idx) => ({
        ...cat,
        image: cat.image || ETHIOPIAN_CATEGORIES[idx % ETHIOPIAN_CATEGORIES.length]?.image,
        itemCount: ETHIOPIAN_CATEGORIES[idx % ETHIOPIAN_CATEGORIES.length]?.itemCount ?? 10,
      }));
    }
    return ETHIOPIAN_CATEGORIES;
  }, [categoriesQuery.data]);

  const liveRestaurants = restaurantsQuery.data ?? [];
  const displayRestaurants =
    liveRestaurants.length > 0 ? liveRestaurants : ETHIOPIAN_RESTAURANTS;

  const filteredDishes = useMemo(() => {
    const liveDishes = popularDishesQuery.data ?? [];
    if (liveDishes.length > 0) {
      if (activeFilter === 'under_500') {
        return liveDishes.filter((d) => d.price < 500);
      }
      return liveDishes;
    }
    return ETHIOPIAN_POPULAR_DISHES.filter((item) => item.filterTags.includes(activeFilter));
  }, [popularDishesQuery.data, activeFilter]);

  const handleHeroSearch = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(
      trimmed
        ? `${APP_ROUTES.RESTAURANTS}?q=${encodeURIComponent(trimmed)}`
        : APP_ROUTES.RESTAURANTS
    );
  };

  const handleCategorySpotlight = (event: MouseEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="savora-hero-surface border-b border-gray-200/80 dark:border-white/10">
        <div
          aria-hidden="true"
          className="savora-orb savora-orb-warm -top-24 right-[8%] h-80 w-80"
        />
        <div
          aria-hidden="true"
          className="savora-orb savora-orb-slate -bottom-24 left-[4%] h-72 w-72"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="savora-fade-up flex flex-col justify-center lg:col-span-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#F97316]/30 bg-orange-50/90 px-3 py-1.5 text-xs font-semibold text-[#EA580C] dark:border-[#F97316]/35 dark:bg-[#F97316]/15 dark:text-[#F97316]">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('heroKicker')}</span>
            </div>

            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-5xl lg:leading-[1.12]">
              {t('heroTitlePrefix')}{' '}
              <span className="savora-gradient-text block sm:inline">
                {t('heroTitleAccent')}
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6B7280] dark:text-[#9CA3AF] sm:text-lg">
              {t('heroDesc')}
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <SearchInput
                  value={heroSearch}
                  onChange={setHeroSearch}
                  placeholder={t('heroSearchPlaceholder')}
                  ariaLabel={t('heroSearchPlaceholder')}
                  onSubmit={() => handleHeroSearch()}
                />
              </div>
              <Button type="submit" variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {t('findFood')}
              </Button>
            </form>

            {/* Trust Indicators */}
            <div className="mt-7 grid grid-cols-1 gap-3 border-t border-gray-200/80 pt-6 sm:grid-cols-3 dark:border-white/10">
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-[#F97316] dark:bg-[#F97316]/15">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{t('etaLabel')}</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-[#D6A756] dark:bg-[#D6A756]/15">
                  <Store className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{t('kitchensLabel')}</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400">
                  <Route className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{t('trackingLabel')}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link
                to={APP_ROUTES.RESTAURANTS}
                className="savora-nav-link font-semibold text-[#111827] hover:text-[#F97316] dark:text-[#F9FAFB] transition-colors"
              >
                {t('browseAll')}
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                to={APP_ROUTES.REGISTER}
                className="savora-nav-link font-medium hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
              >
                {t('createAccount')}
              </Link>
            </div>
          </div>

          {/* Right Hero Photography with Conic Neon Border + Floating Dish Card */}
          <div className="savora-fade-up savora-stagger-2 relative lg:col-span-6">
            <div className="qb-conic-border shadow-2xl">
              <div className="group relative overflow-hidden rounded-[1rem] bg-[#171E2B]">
                <img
                  src={BRAND_IMAGES.heroMesobFeast}
                  alt="Mesob Grand Injera Feast with Doro Wat, golden spiced stews, and freshly baked teff injera"
                  referrerPolicy="no-referrer"
                  className="savora-image-zoom aspect-[4/3] w-full object-cover sm:min-h-[370px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1117]/80 via-[#0D1117]/15 to-transparent"
                />
              </div>
            </div>

            {/* Floating Featured Dish Glass Card */}
            <div className="qb-float-card qb-glass-card relative z-20 mx-3 -mt-12 rounded-2xl p-4 shadow-2xl sm:mx-6 sm:-mt-14 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A756]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('featuredDishLabel')} · Agew Mesob House</span>
                  </p>
                  <h2 className="mt-1 text-base font-bold text-[#111827] dark:text-[#F9FAFB] sm:text-lg">
                    {t('featuredDishName')}
                  </h2>
                  <p className="mt-0.5 text-sm font-extrabold text-[#F97316] tabular-nums">
                    {formatCurrency(ETHIOPIAN_FEATURED_DISH.price)}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    addItem(
                      {
                        id: ETHIOPIAN_FEATURED_DISH.restaurant!.id,
                        name: ETHIOPIAN_FEATURED_DISH.restaurant!.name,
                        slug: ETHIOPIAN_FEATURED_DISH.restaurant!.slug,
                        deliveryFee: ETHIOPIAN_FEATURED_DISH.deliveryFee,
                      },
                      ETHIOPIAN_FEATURED_DISH
                    )
                  }
                >
                  {t('addToCart')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES SECTION */}
      <section
        ref={categoriesReveal.ref}
        className={cn(
          'qb-reveal mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8',
          categoriesReveal.isVisible && 'qb-reveal-visible'
        )}
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-3xl">
              {t('categoriesTitle')}
            </h2>
            <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {t('categoriesSubtitle')}
            </p>
          </div>
          <Link
            to={APP_ROUTES.RESTAURANTS}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] transition-colors hover:text-[#EA580C]"
          >
            <span>{t('allRestaurants')}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-7">
          {categoriesQuery.isLoading ? (
            <SkeletonLoader variant="row" count={3} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {displayCategories.map((category, idx) => (
                <Link
                  key={category.id}
                  to={`${APP_ROUTES.RESTAURANTS}?category=${encodeURIComponent(category.slug)}`}
                  onMouseMove={handleCategorySpotlight}
                  className={cn(
                    'savora-card-hover savora-spotlight savora-card-shine qb-glow-border group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#171E2B]',
                    idx % 3 === 1 && 'savora-stagger-1',
                    idx % 3 === 2 && 'savora-stagger-2'
                  )}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-[#0D1117]">
                    <img
                      src={category.image || BRAND_IMAGES.heroMesobFeast}
                      alt={category.name}
                      className="savora-image-zoom h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1117]/70 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-2 right-2 z-10 rounded-md bg-[#0D1117]/75 px-2 py-0.5 text-[11px] font-semibold text-[#D6A756] backdrop-blur-xs tabular-nums">
                      {category.itemCount} items
                    </span>
                  </div>
                  <div className="relative z-10 p-3.5">
                    <h3 className="text-sm font-bold text-[#111827] transition-colors group-hover:text-[#F97316] dark:text-[#F9FAFB] line-clamp-1">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF] line-clamp-1">
                        {category.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. FEATURED RESTAURANTS SECTION */}
      <section
        ref={restaurantsReveal.ref}
        className={cn(
          'qb-reveal mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8',
          restaurantsReveal.isVisible && 'qb-reveal-visible'
        )}
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-3xl">
              {t('restaurantsTitle')}
            </h2>
            <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {t('restaurantsSubtitle')}
            </p>
          </div>
          <Link
            to={APP_ROUTES.RESTAURANTS}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] transition-colors hover:text-[#EA580C]"
          >
            <span>{t('allRestaurants')}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-7">
          {restaurantsQuery.isLoading ? (
            <SkeletonLoader variant="card" count={3} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  deliveryWindow={
                    'deliveryWindow' in restaurant
                      ? (restaurant as { deliveryWindow?: string }).deliveryWindow
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. POPULAR FOOD ITEMS & DEALS SECTION */}
      <section
        id="deals"
        ref={dishesReveal.ref}
        className={cn(
          'qb-reveal mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8',
          dishesReveal.isVisible && 'qb-reveal-visible'
        )}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-3xl">
              {t('popularDishesTitle')}
            </h2>
            <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {t('popularDishesSubtitle')}
            </p>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            role="tablist"
            aria-label="Filter popular dishes"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-1.5 dark:border-white/10 dark:bg-[#171E2B]"
          >
            {FOOD_FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(filter.id)}
                  className={cn(
                    'rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap',
                    selected
                      ? 'bg-[#F97316] text-white shadow-sm'
                      : 'text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/10 dark:hover:text-[#F9FAFB]'
                  )}
                >
                  {language === 'am' ? filter.labelAm : filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7">
          {popularDishesQuery.isLoading ? (
            <SkeletonLoader variant="card" count={3} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredDishes.map((dish) => {
                const dishFee =
                  'deliveryFee' in dish ? (dish as { deliveryFee?: number }).deliveryFee ?? 75 : 75;
                return (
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
                                deliveryFee: dishFee,
                              },
                              dish
                            )
                        : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Animated Section Divider */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true">
        <div className="savora-divider-shimmer" />
      </div>

      {/* 5. AURORA PARTNER & 4-ROLE PORTALS SECTION */}
      <section
        ref={portalsReveal.ref}
        className={cn(
          'qb-reveal mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8',
          portalsReveal.isVisible && 'qb-reveal-visible'
        )}
      >
        <div className="savora-dark-surface group overflow-hidden rounded-3xl border border-white/10 p-8 text-white shadow-2xl sm:p-10">
          <div aria-hidden="true" className="savora-aurora-ribbon" />

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[#D6A756] uppercase">
                {t('portalsKicker')}
              </p>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {t('portalsTitle')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                {t('portalsDesc')}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to={APP_ROUTES.REGISTER}>
                  <Button variant="neon" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {t('partnerWithUs')}
                  </Button>
                </Link>
                <Link to={APP_ROUTES.ABOUT}>
                  <Button
                    variant="outline"
                    className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 dark:border-white/20 dark:bg-white/5"
                  >
                    {t('navAbout')}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              <Link
                to={APP_ROUTES.RESTAURANT_DASHBOARD}
                className="qb-glow-border rounded-2xl border border-white/10 bg-[#171E2B]/85 p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F97316]/15 text-[#F97316]">
                  <ChefHat className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{t('footerOwner')}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                  Manage live menu availability, prep times, and kitchen order queues.
                </p>
              </Link>

              <Link
                to={APP_ROUTES.RIDER_DASHBOARD}
                className="qb-glow-border rounded-2xl border border-white/10 bg-[#171E2B]/85 p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6A756]/15 text-[#D6A756]">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{t('footerRider')}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                  Receive assigned pickups, toggle availability, and update delivery status.
                </p>
              </Link>

              <Link
                to={APP_ROUTES.ADMIN_DASHBOARD}
                className="qb-glow-border rounded-2xl border border-white/10 bg-[#171E2B]/85 p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{t('footerAdmin')}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                  Approve Ethiopian partner kitchens, oversee couriers, and audit orders.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
