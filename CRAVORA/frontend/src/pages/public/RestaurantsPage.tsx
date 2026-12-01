import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  RestaurantCard,
  SearchInput,
  Select,
  SkeletonLoader,
} from '@/components/common';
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

  const categoryOptions = useMemo(() => {
    const items = categoriesQuery.data ?? [];
    return [
      { label: 'All categories', value: '' },
      ...items.map((item) => ({ label: item.name, value: item.slug })),
    ];
  }, [categoriesQuery.data]);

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

  const restaurants = restaurantsQuery.data?.items ?? [];
  const meta = restaurantsQuery.data?.meta;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Restaurants"
        description="Search partner kitchens, filter by cuisine category, and compare delivery estimates."
      />

      <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by restaurant name or neighborhood..."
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
        ) : restaurantsQuery.error ? (
          <ErrorState
            title="Unable to load restaurants"
            message={restaurantsQuery.error.message}
            onRetry={() => void restaurantsQuery.refetch()}
          />
        ) : restaurants.length === 0 ? (
          <EmptyState
            title="No restaurants found"
            description="No partner kitchens matched your current filters, or the backend API is not connected yet."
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
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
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
