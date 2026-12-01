import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageHeader,
  SkeletonLoader,
} from '@/components/common';
import { CustomerShell } from '@/components/customer';
import { FormErrorBanner } from '@/components/forms';
import { useAsyncData } from '@/hooks';
import { normalizeApiError, userService } from '@/services/api';

const addressSchema = z.object({
  label: z.string().trim().min(2, 'Address label is required (e.g., Home, Office).'),
  country: z.string().trim().min(2, 'Country is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  region: z.string().trim().optional(),
  street: z.string().trim().min(4, 'Street address is required.'),
  instructions: z.string().trim().optional(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

export function SavedAddressesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const addressesQuery = useAsyncData(async () => {
    const res = await userService.getSavedAddresses();
    return res.data;
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: '',
      country: '',
      city: '',
      region: '',
      street: '',
      instructions: '',
    },
  });

  const handleAddAddress = async (values: AddressFormValues) => {
    setSubmitError(null);
    try {
      await userService.createAddress(values);
      reset();
      setModalOpen(false);
      await addressesQuery.refetch();
    } catch (err) {
      setSubmitError(normalizeApiError(err).message);
    }
  };

  const handleDelete = async (addressId: string) => {
    try {
      await userService.deleteAddress(addressId);
      await addressesQuery.refetch();
    } catch {
      // Handled by query state on refetch
    }
  };

  const addresses = addressesQuery.data ?? [];

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: '/customer/dashboard' },
        { label: 'Saved Addresses' },
      ]}
    >
      <PageHeader
        title="Saved Addresses"
        description="Manage delivery destinations used during checkout."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setModalOpen(true)}
          >
            Add address
          </Button>
        }
      />

      <div className="mt-6">
        {addressesQuery.isLoading ? (
          <SkeletonLoader variant="card" count={3} />
        ) : addressesQuery.error ? (
          <ErrorState
            title="Saved addresses unavailable"
            message={addressesQuery.error.message}
            onRetry={() => void addressesQuery.refetch()}
          />
        ) : addresses.length === 0 ? (
          <EmptyState
            title="No saved addresses yet"
            description="Add a delivery address so checkout is faster next time."
            icon={<MapPin className="h-5 w-5" />}
            actionLabel="Add address"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#111827]">{address.label}</h3>
                    {address.isDefault && (
                      <span className="text-xs font-semibold text-[#F97316]">Default</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[#6B7280]">
                    {address.street}
                    <br />
                    {address.city}
                    {address.region ? `, ${address.region}` : ''}, {address.country}
                  </p>
                  {address.instructions && (
                    <p className="mt-2 text-xs text-[#6B7280]">{address.instructions}</p>
                  )}
                </div>
                <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleDelete(address.id)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#DC2626]" />}
                    className="text-[#DC2626] hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add delivery address"
        description="Enter full street and city details for courier delivery."
      >
        <form onSubmit={handleSubmit(handleAddAddress)} className="space-y-4">
          <FormErrorBanner message={submitError} />
          <Input
            label="Label"
            placeholder="Home or Office"
            required
            error={errors.label?.message}
            {...register('label')}
          />
          <Input
            label="Street address"
            placeholder="742 Evergreen Terrace, Apt 4B"
            required
            error={errors.street?.message}
            {...register('street')}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="City"
              required
              error={errors.city?.message}
              {...register('city')}
            />
            <Input
              label="Region / State"
              error={errors.region?.message}
              {...register('region')}
            />
          </div>
          <Input
            label="Country"
            required
            error={errors.country?.message}
            {...register('country')}
          />
          <Input
            label="Delivery instructions"
            placeholder="Gate code, floor, or drop-off note"
            error={errors.instructions?.message}
            {...register('instructions')}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save address
            </Button>
          </div>
        </form>
      </Modal>
    </CustomerShell>
  );
}
