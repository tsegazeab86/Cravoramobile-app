import { useState } from 'react';
import {
  Button,
  ConfirmationDialog,
  DataTable,
  PageHeader,
  Pagination,
  StatusBadge,
  type DataTableColumn,
} from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { AdminShell } from '@/components/admin';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { normalizeApiError, userService } from '@/services/api';
import type { User } from '@/types';
import { formatShortDate } from '@/utils';

export function AdminRidersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [targetRider, setTargetRider] = useState<User | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const ridersQuery = useAsyncData(
    async () => {
      const res = await userService.listUsers({
        page,
        limit: 10,
        role: 'DELIVERY_RIDER',
        search: debouncedSearch || undefined,
      });
      return res.data;
    },
    [page, debouncedSearch]
  );

  const handleConfirmToggle = async () => {
    if (!targetRider) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      await userService.updateUserStatus(targetRider.id, !targetRider.isActive);
      setTargetRider(null);
      await ridersQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
      setTargetRider(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const columns: DataTableColumn<User>[] = [
    {
      key: 'fullName',
      header: 'Courier',
      render: (rider) => (
        <div>
          <p className="font-semibold text-[#111827]">{rider.fullName}</p>
          <p className="text-xs text-[#6B7280]">{rider.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (rider) => rider.phone ?? '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (rider) => (
        <StatusBadge
          label={rider.isActive ? 'Active' : 'Suspended'}
          tone={rider.isActive ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (rider) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatShortDate(rider.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (rider) => (
        <Button
          variant={rider.isActive ? 'outline' : 'primary'}
          size="sm"
          onClick={() => setTargetRider(rider)}
        >
          {rider.isActive ? 'Suspend' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Riders' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search riders..."
    >
      <PageHeader
        title="Riders Management"
        description="Review registered delivery couriers and manage fleet account status."
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={ridersQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={ridersQuery.isLoading}
          error={ridersQuery.error}
          onRetry={() => void ridersQuery.refetch()}
          emptyTitle="No delivery riders found"
          emptyDescription="Registered courier accounts will appear here once backend user APIs are active."
        />

        {ridersQuery.data?.meta && (
          <Pagination
            page={ridersQuery.data.meta.page}
            totalPages={ridersQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <ConfirmationDialog
        isOpen={Boolean(targetRider)}
        title={targetRider?.isActive ? 'Suspend Courier Account?' : 'Activate Courier Account?'}
        description={
          targetRider?.isActive
            ? `Suspend ${targetRider.fullName}? They will not receive new delivery assignments.`
            : `Restore courier account access for ${targetRider?.fullName ?? ''}?`
        }
        confirmLabel={targetRider?.isActive ? 'Suspend rider' : 'Activate rider'}
        variant={targetRider?.isActive ? 'danger' : 'primary'}
        isLoading={isUpdating}
        onConfirm={() => void handleConfirmToggle()}
        onCancel={() => setTargetRider(null)}
      />
    </AdminShell>
  );
}
