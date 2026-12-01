import { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  ConfirmationDialog,
  DataTable,
  PageHeader,
  Select,
  StatusBadge,
  type DataTableColumn,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { MenuItemFormModal, RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { menuService, normalizeApiError, restaurantService } from '@/services/api';
import type { MenuItem } from '@/types';
import { formatCurrency } from '@/utils';

export function RestaurantMenuPage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const restaurantQuery = useAsyncData(async () => {
    const res = await restaurantService.getOwnerRestaurant();
    return res.data;
  }, []);

  const categoriesQuery = useAsyncData(async () => {
    const res = await menuService.listFoodCategories();
    return res.data;
  }, []);

  const menuQuery = useAsyncData(async () => {
    const res = await menuService.listMenuItems({
      restaurantId: restaurantQuery.data?.id,
      categoryId: categoryId || undefined,
      search: debouncedSearch || undefined,
    });
    return res.data;
  }, [restaurantQuery.data?.id, categoryId, debouncedSearch]);

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const categoryOptions = useMemo(
    () => [
      { label: 'All categories', value: '' },
      ...categories.map((cat) => ({ label: cat.name, value: cat.id })),
    ],
    [categories]
  );

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await menuService.deleteMenuItem(deletingItem.id);
      setDeletingItem(null);
      await menuQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: DataTableColumn<MenuItem>[] = [
    {
      key: 'name',
      header: 'Dish',
      render: (item) => (
        <div>
          <p className="font-semibold text-[#111827]">{item.name}</p>
          {item.description && (
            <p className="line-clamp-1 max-w-xs text-xs text-[#6B7280]">{item.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (item) => item.category?.name ?? '—',
    },
    {
      key: 'prepTime',
      header: 'Prep time',
      render: (item) => (
        <span className="text-xs text-[#6B7280] tabular-nums">{item.preparationTime} min</span>
      ),
    },
    {
      key: 'availability',
      header: 'Availability',
      render: (item) => (
        <StatusBadge
          label={item.isAvailable ? 'Available' : 'Unavailable'}
          tone={item.isAvailable ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      render: (item) => <span className="font-semibold">{formatCurrency(item.price)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
            onClick={() => {
              setEditingItem(item);
              setModalOpen(true);
            }}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setDeletingItem(item)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Menu' },
      ]}
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search dishes..."
    >
      <PageHeader
        title="Menu Management"
        description="Add, update, price, and control real-time availability of your restaurant dishes."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-48">
              <Select
                aria-label="Filter menu by category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                options={categoryOptions}
              />
            </div>
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
            >
              Add food item
            </Button>
          </div>
        }
      />

      <div className="mt-6 space-y-4">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={menuQuery.data ?? []}
          rowKey={(row) => row.id}
          isLoading={menuQuery.isLoading}
          error={menuQuery.error}
          onRetry={() => void menuQuery.refetch()}
          emptyTitle="No menu items found"
          emptyDescription="Add your first dish to start receiving customer orders."
          emptyActionLabel="Add food item"
          onEmptyAction={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        />
      </div>

      <MenuItemFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        initialItem={editingItem}
        onSaved={() => void menuQuery.refetch()}
      />

      <ConfirmationDialog
        isOpen={Boolean(deletingItem)}
        title="Delete Menu Item?"
        description={`Are you sure you want to remove "${deletingItem?.name ?? ''}" from your menu? Historical order snapshots will remain preserved.`}
        confirmLabel="Delete dish"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingItem(null)}
      />
    </RestaurantShell>
  );
}
