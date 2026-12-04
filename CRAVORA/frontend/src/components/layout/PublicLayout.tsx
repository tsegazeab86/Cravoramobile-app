import { Outlet } from 'react-router-dom';
import { PublicFooter, PublicNavbar } from '@/components/navigation';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF7ED] text-[#111827] transition-colors duration-200 dark:bg-[#0D1117] dark:text-[#F9FAFB]">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
