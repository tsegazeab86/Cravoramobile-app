import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  ErrorState,
  Input,
  PageHeader,
  Select,
  SkeletonLoader,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { RiderShell } from '@/components/rider';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useAuth } from '@/hooks';
import { deliveryService, normalizeApiError } from '@/services/api';
import type { RiderAvailabilityStatus } from '@/types';

const AVAILABILITY_OPTIONS = [
  { label: 'Available for dispatch', value: 'AVAILABLE' },
  { label: 'Busy', value: 'BUSY' },
  { label: 'Offline', value: 'OFFLINE' },
];

export function RiderProfilePage() {
  const { user } = useAuth();
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const riderQuery = useAsyncData(async () => {
    const res = await deliveryService.getRiderProfile();
    return res.data;
  }, []);

  const rider = riderQuery.data;

  const handleAvailabilityChange = async (nextStatus: RiderAvailabilityStatus) => {
    setIsUpdating(true);
    setUpdateError(null);
    setSavedMessage(null);
    try {
      await deliveryService.updateRiderAvailability(nextStatus);
      await riderQuery.refetch();
      setSavedMessage('Availability status updated.');
    } catch (err) {
      setUpdateError(normalizeApiError(err).message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <RiderShell
      breadcrumbs={[
        { label: 'Rider', to: APP_ROUTES.RIDER_DASHBOARD },
        { label: 'Profile' },
      ]}
    >
      <PageHeader
        title="Rider Profile"
        description="Inspect your courier account details, registered vehicle, and live availability."
      />

      <div className="mt-6 max-w-2xl">
        {riderQuery.isLoading ? (
          <SkeletonLoader variant="text" count={4} />
        ) : riderQuery.error && !rider ? (
          <ErrorState
            title="Rider profile unavailable"
            message={riderQuery.error.message}
            onRetry={() => void riderQuery.refetch()}
          />
        ) : (
          <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <FormErrorBanner message={updateError} />

            {savedMessage && (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-[#16A34A]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{savedMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Courier name" value={user?.fullName ?? '—'} disabled />
              <Input label="Email" value={user?.email ?? '—'} disabled />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Vehicle type" value={rider?.vehicleType ?? '—'} disabled />
              <Input
                label="Vehicle registration"
                value={rider?.vehicleRegistration ?? '—'}
                disabled
              />
            </div>

            <Select
              label="Availability status"
              value={rider?.availabilityStatus ?? 'OFFLINE'}
              disabled={isUpdating || !rider}
              onChange={(e) =>
                void handleAvailabilityChange(e.target.value as RiderAvailabilityStatus)
              }
              options={AVAILABILITY_OPTIONS}
              helperText="Controls whether new delivery orders can be assigned to you."
            />
          </div>
        )}
      </div>
    </RiderShell>
  );
}
