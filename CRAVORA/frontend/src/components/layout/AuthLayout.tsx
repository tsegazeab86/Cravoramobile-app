import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { BrandLogo } from '@/components/navigation';
import { APP_ROUTES } from '@/constants';
import { useTheme } from '@/hooks';

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="savora-hero-surface flex min-h-screen flex-col text-[#111827] dark:text-[#F9FAFB]">
      <header className="savora-glass border-b border-gray-200/80 dark:border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white/90 text-[#111827] hover:border-[#F97316]/50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4 text-[#D6A756]" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to={APP_ROUTES.HOME}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="qb-glass-card w-full max-w-md rounded-2xl p-6 shadow-xl sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
