import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common';
import { APP_ROUTES } from '@/constants';

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#111827]">Access restricted</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Your current account role does not have permission to view this workspace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={APP_ROUTES.HOME}>
            <Button variant="primary">Return home</Button>
          </Link>
          <Link to={APP_ROUTES.LOGIN}>
            <Button variant="outline">Switch account</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
