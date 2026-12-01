import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Button,
  DataTable,
  Input,
  Modal,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from '@/components/common';
import { FormErrorBanner, Textarea } from '@/components/forms';
import { RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { menuService, normalizeApiError } from '@/services/api';
import type { FoodCategory } from '@/types';

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().optional(),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function RestaurantCategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FoodCategory | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const categoriesQuery = useAsyncData(async () => {
    const res = await menuService.listFoodCategories();
    return res.data;
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    values: {
      name: editingCategory?.name ?? '',
      slug: editingCategory?.slug ?? '',
      description: editingCategory?.description ?? '',
      isActive: editingCategory?.isActive ?? true,
    },
  });

  const openCreateModal = () => {
    setEditingCategory(null);
    setSubmitError(null);
    reset({ name: '', slug: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEditModal = (category: FoodCategory) => {
    setEditingCategory(category);
    setSubmitError(null);
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    setSubmitError(null);
    try {
      const payload = {
        name: values.name,
        slug: values.slug,
        description: values.description || undefined,
        isActive: values.isActive,
      };
      if (editingCategory) {
        await menuService.updateFoodCategory(editingCategory.id, payload);
      } else {
        await menuService.createFoodCategory(payload);
      }
      setModalOpen(false);
      await categoriesQuery.refetch();
    } catch (err) {
      setSubmitError(normalizeApiError(err).message);
    }
  };

  const columns: DataTableColumn<FoodCategory>[] = [
    {
      key: 'name',
      header: 'Category',
      render: (cat) => <span className="font-semibold text-[#111827]">{cat.name}</span>,
    },
    {
      key: 'slug',
      header: 'Slug',
      render: (cat) => <span className="font-mono text-xs text-[#6B7280]">{cat.slug}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (cat) => (
        <span className="text-sm text-[#6B7280]">{cat.description || '—'}</span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (cat) => (
        <StatusBadge
          label={cat.isActive ? 'Active' : 'Inactive'}
          tone={cat.isActive ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (cat) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Edit3 className="h-3.5 w-3.5" />}
          onClick={() => openEditModal(cat)}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Categories' },
      ]}
    >
      <PageHeader
        title="Food Categories"
        description="Organize your dishes into clear culinary categories for customer browsing."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreateModal}
          >
            Add category
          </Button>
        }
      />

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={categoriesQuery.data ?? []}
          rowKey={(row) => row.id}
          isLoading={categoriesQuery.isLoading}
          error={categoriesQuery.error}
          onRetry={() => void categoriesQuery.refetch()}
          emptyTitle="No food categories yet"
          emptyDescription="Create categories to group your menu items cleanly."
          emptyActionLabel="Add category"
          onEmptyAction={openCreateModal}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add Food Category'}
        description="Categories organize dishes across restaurant menus."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorBanner message={submitError} />

          <Input
            label="Category name"
            required
            placeholder="Artisan Pizzas"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Slug"
            required
            placeholder="artisan-pizzas"
            error={errors.slug?.message}
            {...register('slug')}
          />

          <Textarea
            label="Description"
            placeholder="Optional category summary..."
            error={errors.description?.message}
            {...register('description')}
          />

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-[#F97316] focus:ring-[#F97316]"
              {...register('isActive')}
            />
            <span>Active category</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingCategory ? 'Save changes' : 'Create category'}
            </Button>
          </div>
        </form>
      </Modal>
    </RestaurantShell>
  );
}
