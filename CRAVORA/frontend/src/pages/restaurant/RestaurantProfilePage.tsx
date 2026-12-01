import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Button,
  ErrorState,
  Input,
  PageHeader,
  SkeletonLoader,
  StatusBadge,
} from '@/components/common';
import { FormErrorBanner, Textarea } from '@/components/forms';
import { RestaurantShell } from '@/components/restaurant';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { normalizeApiError, restaurantService } from '@/services/api';

const restaurantProfileSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name must be at least 2 characters.'),
  description: z.string().trim().optional(),
  phone: z.string().trim().min(6, 'Contact phone number is required.'),
  email: z.string().trim().email('Enter a valid email address.').or(z.literal('')),
  openingTime: z.string().trim().min(4, 'Opening time is required (e.g. 09:00).'),
  closingTime: z.string().trim().min(4, 'Closing time is required (e.g. 22:00).'),
  isActive: z.boolean(),
});

type RestaurantProfileValues = z.infer<typeof restaurantProfileSchema>;

export function RestaurantProfilePage() {
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const profileQuery = useAsyncData(async () => {
    const res = await restaurantService.getOwnerRestaurant();
    return res.data;
  }, []);

  const restaurant = profileQuery.data;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RestaurantProfileValues>({
    resolver: zodResolver(restaurantProfileSchema),
    values: {
      name: restaurant?.name ?? '',
      description: restaurant?.description ?? '',
      phone: restaurant?.phone ?? '',
      email: restaurant?.email ?? '',
      openingTime: restaurant?.openingTime ?? '09:00',
      closingTime: restaurant?.closingTime ?? '22:00',
      isActive: restaurant?.isActive ?? true,
    },
  });

  const onSubmit = async (values: RestaurantProfileValues) => {
    setSaveError(null);
    setSavedMessage(null);
    try {
      await restaurantService.updateOwnerRestaurant({
        name: values.name,
        description: values.description || undefined,
        phone: values.phone,
        email: values.email || undefined,
        openingTime: values.openingTime,
        closingTime: values.closingTime,
        isActive: values.isActive,
      });
      await profileQuery.refetch();
      setSavedMessage('Restaurant profile saved.');
    } catch (err) {
      setSaveError(normalizeApiError(err).message);
    }
  };

  return (
    <RestaurantShell
      breadcrumbs={[
        { label: 'Restaurant', to: APP_ROUTES.RESTAURANT_DASHBOARD },
        { label: 'Profile' },
      ]}
    >
      <PageHeader
        title="Restaurant Profile"
        description="Manage storefront details, operating hours, and kitchen availability."
        actions={
          restaurant ? (
            <StatusBadge
              label={restaurant.isApproved ? 'Approved Partner' : 'Pending Admin Approval'}
              tone={restaurant.isApproved ? 'success' : 'warning'}
            />
          ) : undefined
        }
      />

      <div className="mt-6 max-w-2xl">
        {profileQuery.isLoading ? (
          <SkeletonLoader variant="text" count={5} />
        ) : profileQuery.error && !restaurant ? (
          <ErrorState
            title="Restaurant profile unavailable"
            message={profileQuery.error.message}
            onRetry={() => void profileQuery.refetch()}
          />
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 rounded-xl border border-gray-200 bg-white p-6"
          >
            <FormErrorBanner message={saveError} />

            {savedMessage && (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-[#16A34A]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{savedMessage}</span>
              </div>
            )}

            <Input
              label="Restaurant name"
              required
              error={errors.name?.message}
              {...register('name')}
            />

            <Textarea
              label="Description"
              placeholder="Describe your kitchen, culinary style, and specialties..."
              error={errors.description?.message}
              {...register('description')}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Phone number"
                type="tel"
                required
                error={errors.phone?.message}
                {...register('phone')}
              />
              <Input
                label="Public email"
                type="email"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Opening time"
                type="time"
                required
                error={errors.openingTime?.message}
                {...register('openingTime')}
              />
              <Input
                label="Closing time"
                type="time"
                required
                error={errors.closingTime?.message}
                {...register('closingTime')}
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-[#F97316] focus:ring-[#F97316]"
                {...register('isActive')}
              />
              <span>Accepting online orders right now</span>
            </label>

            <div className="flex justify-end border-t border-gray-200 pt-4">
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Save profile
              </Button>
            </div>
          </form>
        )}
      </div>
    </RestaurantShell>
  );
}
