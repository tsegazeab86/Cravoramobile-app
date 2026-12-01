import { useState } from 'react';
import {
  Button,
  ConfirmationDialog,
  DataTable,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  type DataTableColumn,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { AdminShell } from '@/components/admin';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { normalizeApiError, restaurantService } from '@/services/api';
import type { Restaurant } from '@/types';
import { formatShortDate } from '@/utils';

const APPROVAL_OPTIONS = [
  { label: 'All approval states', value: '' },
  { label: 'Approved', value: 'true' },
  { label: 'Pending approval', value: 'false' },
];

export function AdminRestaurantsPage() {
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [page, setPage] = useState(1);
  const [targetRestaurant, setTargetRestaurant] = useState<Restaurant | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const restaurantsQuery = useAsyncData(
    async () => {
      const res = await restaurantService.listRestaurants({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        isApproved:
          approvalFilter === '' ? undefined : approvalFilter === 'true',
      });
      return res.data;
    },
    [page, debouncedSearch, approvalFilter]
  );

  const handleConfirmApproval = async () => {
    if (!targetRestaurant) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      await restaurantService.updateApprovalStatus(
        targetRestaurant.id,
        !targetRestaurant.isApproved
      );
      setTargetRestaurant(null);
      await restaurantsQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
      setTargetRestaurant(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const columns: DataTableColumn<Restaurant>[] = [
    {
      key: 'name',
      header: 'Restaurant',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#111827]">{r.name}</p>
          <p className="text-xs text-[#6B7280]">{r.phone}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => r.category?.name ?? '—',
    },
    {
      key: 'approval',
      header: 'Approval',
      render: (r) => (
        <StatusBadge
          label={r.isApproved ? 'Approved' : 'Pending'}
          tone={r.isApproved ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'active',
      header: 'Storefront',
      render: (r) => (
        <StatusBadge
          label={r.isActive ? 'Open' : 'Paused'}
          tone={r.isActive ? 'accent' : 'neutral'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (r) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatShortDate(r.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <Button
          variant={r.isApproved ? 'outline' : 'primary'}
          size="sm"
          onClick={() => setTargetRestaurant(r)}
        >
          {r.isApproved ? 'Revoke approval' : 'Approve'}
        </Button>
      ),
    },
  ];

  return (
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Restaurants' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search restaurants..."
    >
      <PageHeader
        title="Restaurants Management"
        description="Review onboarding applications, approve partner kitchens, and monitor storefront availability."
        actions={
          <div className="w-52">
            <Select
              aria-label="Filter restaurants by approval status"
              value={approvalFilter}
              onChange={(e) => {
                setApprovalFilter(e.target.value);
                setPage(1);
              }}
              options={APPROVAL_OPTIONS}
            />
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={restaurantsQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={restaurantsQuery.isLoading}
          error={restaurantsQuery.error}
          onRetry={() => void restaurantsQuery.refetch()}
          emptyTitle="No restaurants found"
          emptyDescription="Partner restaurants will appear here once backend restaurant APIs are active."
        />

        {restaurantsQuery.data?.meta && (
          <Pagination
            page={restaurantsQuery.data.meta.page}
            totalPages={restaurantsQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <ConfirmationDialog
        isOpen={Boolean(targetRestaurant)}
        title={
          targetRestaurant?.isApproved
            ? 'Revoke Restaurant Approval?'
            : 'Approve Restaurant Partner?'
        }
        description={
          targetRestaurant?.isApproved
            ? `Revoking approval will hide "${targetRestaurant.name}" from public storefront listings.`
            : `Approve "${targetRestaurant?.name ?? ''}" so customers can browse their menu and place orders.`
        }
        confirmLabel={targetRestaurant?.isApproved ? 'Revoke approval' : 'Approve restaurant'}
        variant={targetRestaurant?.isApproved ? 'danger' : 'primary'}
        isLoading={isUpdating}
        onConfirm={() => void handleConfirmApproval()}
        onCancel={() => setTargetRestaurant(null)}
      />
    </AdminShell>
  );
}
