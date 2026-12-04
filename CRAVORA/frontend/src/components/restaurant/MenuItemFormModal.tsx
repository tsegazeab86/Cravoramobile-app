import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/common';
import { FormErrorBanner, Textarea } from '@/components/forms';
import { menuService, normalizeApiError } from '@/services/api';
import type { FoodCategory, MenuItem } from '@/types';

const menuItemSchema = z.object({
  name: z.string().trim().min(2, 'Dish name must be at least 2 characters.'),
  categoryId: z.string().min(1, 'Please select a food category.'),
  description: z.string().trim().optional(),
  price: z.number().positive('Price must be greater than zero.'),
  preparationTime: z
    .number()
    .int('Preparation time must be a whole number.')
    .min(1, 'Minimum preparation time is 1 minute.'),
  image: z.string().trim().optional(),
  isAvailable: z.boolean(),
});

type MenuItemFormValues = z.infer<typeof menuItemSchema>;

export interface MenuItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: FoodCategory[];
  initialItem?: MenuItem | null;
  onSaved: () => void;
}

export function MenuItemFormModal({
  isOpen,
  onClose,
  categories,
  initialItem,
  onSaved,
}: MenuItemFormModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEditing = Boolean(initialItem);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema),
    values: {
      name: initialItem?.name ?? '',
      categoryId: initialItem?.categoryId ?? categories[0]?.id ?? '',
      description: initialItem?.description ?? '',
      price: initialItem?.price ?? 12.5,
      preparationTime: initialItem?.preparationTime ?? 15,
      image: initialItem?.image ?? '',
      isAvailable: initialItem?.isAvailable ?? true,
    },
  });

  const handleFormSubmit = async (values: MenuItemFormValues) => {
    setSubmitError(null);
    try {
      const payload = {
        name: values.name,
        categoryId: values.categoryId,
        description: values.description || undefined,
        price: values.price,
        preparationTime: values.preparationTime,
        image: values.image || undefined,
        isAvailable: values.isAvailable,
      };
      if (initialItem) {
        await menuService.updateMenuItem(initialItem.id, payload);
      } else {
        await menuService.createMenuItem(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setSubmitError(normalizeApiError(err).message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Menu Dish' : 'Add New Menu Dish'}
      description={
        isEditing
          ? 'Update pricing, preparation time, or availability for this menu item.'
          : 'Publish a new dish to your restaurant storefront.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <FormErrorBanner message={submitError} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Dish name"
            required
            placeholder="Wood-Fired Margherita"
            error={errors.name?.message}
            {...register('name')}
          />

          <Select
            label="Category"
            required
            placeholder={categories.length === 0 ? 'No categories loaded' : 'Select category'}
            options={categories.map((cat) => ({
              label: cat.name,
              value: cat.id,
            }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />
        </div>

        <Textarea
          label="Description"
          placeholder="San Marzano tomatoes, fresh fior di latte, basil..."
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Price (USD)"
            type="number"
            step="0.01"
            min="0.01"
            required
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="Preparation time (minutes)"
            type="number"
            step="1"
            min="1"
            required
            error={errors.preparationTime?.message}
            {...register('preparationTime', { valueAsNumber: true })}
          />
        </div>

        <Input
          label="Image URL"
          type="url"
          placeholder="https://..."
          helperText="Optional high-resolution image URL for the storefront menu."
          error={errors.image?.message}
          {...register('image')}
        />

        <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300 text-[#F97316] focus:ring-[#F97316]"
            {...register('isAvailable')}
          />
          <span>Available for customer ordering</span>
        </label>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Create dish'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
