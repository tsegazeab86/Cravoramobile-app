import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, ErrorState, Input, PageHeader, SkeletonLoader } from '@/components/common';
import { CustomerShell } from '@/components/customer';
import { FormErrorBanner } from '@/components/forms';
import { useAsyncData, useAuth } from '@/hooks';
import { normalizeApiError, userService } from '@/services/api';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  phone: z.string().trim().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function CustomerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const profileQuery = useAsyncData(async () => {
    const res = await userService.getProfile();
    return res.data;
  }, []);

  const currentProfile = profileQuery.data ?? user;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: currentProfile?.fullName ?? '',
      phone: currentProfile?.phone ?? '',
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setSaveError(null);
    setSavedMessage(null);
    try {
      await userService.updateProfile({
        fullName: values.fullName,
        phone: values.phone || null,
      });
      await refreshUser();
      setSavedMessage('Profile details updated.');
    } catch (err) {
      setSaveError(normalizeApiError(err).message);
    }
  };

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: '/customer/dashboard' },
        { label: 'Profile' },
      ]}
    >
      <PageHeader
        title="Customer Profile"
        description="Update your contact information used for order receipts and courier handoffs."
      />

      <div className="mt-6 max-w-2xl">
        {profileQuery.isLoading ? (
          <SkeletonLoader variant="text" count={4} />
        ) : profileQuery.error && !currentProfile ? (
          <ErrorState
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
              label="Full name"
              required
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <Input
              label="Email address"
              type="email"
              value={currentProfile?.email ?? ''}
              disabled
              helperText="Email address cannot be modified directly."
            />

            <Input
              label="Phone number"
              type="tel"
              placeholder="+1 555 010 2030"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <div className="flex justify-end">
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </CustomerShell>
  );
}
