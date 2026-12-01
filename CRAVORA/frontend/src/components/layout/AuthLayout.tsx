import { ArrowLeft } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { BrandLogo } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#111827]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <Link
            to={APP_ROUTES.HOME}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xs sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
