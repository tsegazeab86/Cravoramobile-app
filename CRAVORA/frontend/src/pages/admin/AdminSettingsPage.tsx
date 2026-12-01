import { AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/admin';
import { Input, PageHeader } from '@/components/common';
import { APP_ROUTES } from '@/constants';
import { API_BASE_URL } from '@/services/api';

export function AdminSettingsPage() {
  return (
    <AdminShell
      breadcrumbs={[
        { label: 'Admin', to: APP_ROUTES.ADMIN_DASHBOARD },
        { label: 'Settings' },
      ]}
    >
      <PageHeader
        title="Platform Settings"
        description="Inspect environment configuration and platform-wide operational defaults."
      />

      <div className="mt-6 max-w-2xl space-y-6">
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Backend settings persistence pending</p>
            <p className="mt-0.5 text-xs text-amber-700">
              Global fee schedules and operational toggles will become editable once the Stage 3
              backend settings endpoint is connected.
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-[#111827]">Frontend API Configuration</h2>
          <Input
            label="Configured API Base URL"
            value={API_BASE_URL}
            disabled
            helperText="Controlled via VITE_API_BASE_URL environment variable."
          />
          <Input
            label="Platform Name"
            value="CRAVORA"
            disabled
            helperText="Brand identity configured for the storefront and all role portals."
          />
        </div>
      </div>
    </AdminShell>
  );
}
