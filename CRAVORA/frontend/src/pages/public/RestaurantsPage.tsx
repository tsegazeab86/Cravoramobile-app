import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  EmptyState,
  PageHeader,
  Pagination,
  RestaurantCard,
  SearchInput,
  Select,
  SkeletonLoader,
} from '@/components/common';
import {
  ETHIOPIAN_RESTAURANT_CATEGORIES,
  ETHIOPIAN_RESTAURANTS,
} from '@/data/ethiopianCatalog';
import { useAsyncData, useDebounce } from '@/hooks';
import { restaurantService, type ListRestaurantsParams } from '@/services/api';

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Highest rated', value: 'rating' },
  { label: 'Fastest delivery', value: 'delivery_time' },
  { label: 'Lowest delivery fee', value: 'delivery_fee' },
];

export function RestaurantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialCategory = searchParams.get('category') ?? '';

  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<NonNullable<ListRestaurantsParams['sort']>>('featured');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const categoriesQuery = useAsyncData(async () => {
    const res = await restaurantService.listRestaurantCategories();
    return res.data;
  }, []);

  const restaurantsQuery = useAsyncData(
    async () => {
      const res = await restaurantService.listRestaurants({
        page,
        limit: 12,
        search: debouncedSearch.trim() || undefined,
        category: category || undefined,
        sort,
      });
      return res.data;
    },
    [page, debouncedSearch, category, sort]
  );

  const liveCategories = categoriesQuery.data ?? [];
  const effectiveCategories =
    liveCategories.length > 0 ? liveCategories : ETHIOPIAN_RESTAURANT_CATEGORIES;

  const categoryOptions = useMemo(
    () => [
      { label: 'All categories', value: '' },
      ...effectiveCategories.map((item) => ({ label: item.name, value: item.slug })),
    ],
    [effectiveCategories]
  );

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (nextCategory) {
      next.set('category', nextCategory);
    } else {
      next.delete('category');
    }
    setSearchParams(next, { replace: true });
  };

  const liveRestaurants = restaurantsQuery.data?.items ?? [];
  const hasLiveData = !restaurantsQuery.error && liveRestaurants.length > 0;

  // When live DB is unconfigured or empty, apply real client-side search/filter/sort on Ethiopian partner kitchens
  const showcaseRestaurants = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = ETHIOPIAN_RESTAURANTS.filter((r) => {
      const matchesCat = !category || r.category?.slug === category || r.categoryId.includes(category);
      const matchesQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description ?? '').toLowerCase().includes(q) ||
        (r.address?.city ?? '').toLowerCase().includes(q) ||
        (r.category?.name ?? '').toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });

    if (sort === 'rating') {
      return [...list].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));
    }
    if (sort === 'delivery_time') {
      return [...list].sort(
        (a, b) => (a.estimatedDeliveryMinutes ?? 99) - (b.estimatedDeliveryMinutes ?? 99)
      );
    }
    if (sort === 'delivery_fee') {
      return [...list].sort((a, b) => (a.deliveryFee ?? 999) - (b.deliveryFee ?? 999));
    }
    return list;
  }, [debouncedSearch, category, sort]);

  const restaurants = hasLiveData ? liveRestaurants : showcaseRestaurants;
  const meta = hasLiveData ? restaurantsQuery.data?.meta : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Ethiopian Partner Kitchens"
        description="Search partner kitchens across Injibara and Addis Ababa, filter by specialty, and compare ETB delivery estimates."
      />

      <div className="savora-fade-up mt-6 grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-12 dark:border-white/10 dark:bg-[#171E2B]">
        <div className="sm:col-span-6">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by kitchen name, neighborhood, or specialty..."
            ariaLabel="Search restaurants"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            options={categoryOptions}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Sort restaurants"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as NonNullable<ListRestaurantsParams['sort']>);
              setPage(1);
            }}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      <div className="mt-8">
        {restaurantsQuery.isLoading ? (
          <SkeletonLoader variant="card" count={6} />
        ) : restaurants.length === 0 ? (
          <EmptyState
            title="No restaurants found"
            description="No partner kitchens matched your current search or category filters."
            actionLabel={search || category ? 'Reset filters' : undefined}
            onAction={
              search || category
                ? () => {
                    setSearch('');
                    handleCategoryChange('');
                  }
                : undefined
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant) => (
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
            {meta && (
              <div className="mt-8">
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
