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
import { APP_ROUTES, ROLE_LABELS } from '@/constants';
import { useAsyncData, useDebounce } from '@/hooks';
import { normalizeApiError, userService } from '@/services/api';
import type { User, UserRole } from '@/types';
import { formatShortDate } from '@/utils';

const ROLE_OPTIONS = [
  { label: 'All roles', value: '' },
  { label: 'Customer', value: 'CUSTOMER' },
  { label: 'Restaurant Owner', value: 'RESTAURANT_OWNER' },
  { label: 'Delivery Rider', value: 'DELIVERY_RIDER' },
  { label: 'Super Admin', value: 'SUPER_ADMIN' },
];

export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const usersQuery = useAsyncData(
    async () => {
      const res = await userService.listUsers({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        role: (role as UserRole) || undefined,
      });
      return res.data;
    },
    [page, debouncedSearch, role]
  );

  const handleConfirmToggle = async () => {
    if (!targetUser) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      await userService.updateUserStatus(targetUser.id, !targetUser.isActive);
      setTargetUser(null);
      await usersQuery.refetch();
    } catch (err) {
      setActionError(normalizeApiError(err).message);
      setTargetUser(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const columns: DataTableColumn<User>[] = [
    {
      key: 'fullName',
      header: 'User',
      render: (user) => (
        <div>
          <p className="font-semibold text-[#111827]">{user.fullName}</p>
          <p className="text-xs text-[#6B7280]">{user.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => (
        <span className="text-sm text-[#111827]">{ROLE_LABELS[user.role]}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (user) => user.phone ?? '—',
    },
    {
      key: 'status',
      header: 'Account',
      render: (user) => (
        <StatusBadge
          label={user.isActive ? 'Active' : 'Suspended'}
          tone={user.isActive ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (user) => (
        <span className="text-xs text-[#6B7280] tabular-nums">
          {formatShortDate(user.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (user) => (
        <Button
          variant={user.isActive ? 'outline' : 'primary'}
          size="sm"
          onClick={() => setTargetUser(user)}
        >
          {user.isActive ? 'Suspend' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Users' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search users by name or email..."
    >
      <PageHeader
        title="Users Management"
        description="Search accounts across all CRAVORA roles and manage account activation."
        actions={
          <div className="w-48">
            <Select
              aria-label="Filter users by role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              options={ROLE_OPTIONS}
            />
          </div>
        }
      />

      <div className="mt-6 space-y-6">
        <FormErrorBanner message={actionError} />

        <DataTable
          columns={columns}
          data={usersQuery.data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={usersQuery.isLoading}
          error={usersQuery.error}
          onRetry={() => void usersQuery.refetch()}
          emptyTitle="No users found"
          emptyDescription="User accounts will appear here once backend admin user endpoints are active."
        />

        {usersQuery.data?.meta && (
          <Pagination
            page={usersQuery.data.meta.page}
            totalPages={usersQuery.data.meta.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <ConfirmationDialog
        isOpen={Boolean(targetUser)}
        title={targetUser?.isActive ? 'Suspend User Account?' : 'Activate User Account?'}
        description={
          targetUser?.isActive
            ? `Suspend ${targetUser.fullName} (${targetUser.email})? They will lose access until reactivated.`
            : `Restore platform access for ${targetUser?.fullName ?? ''}?`
        }
        confirmLabel={targetUser?.isActive ? 'Suspend user' : 'Activate user'}
        variant={targetUser?.isActive ? 'danger' : 'primary'}
        isLoading={isUpdating}
        onConfirm={() => void handleConfirmToggle()}
        onCancel={() => setTargetUser(null)}
      />
    </AdminShell>
  );
}
