import { Outlet } from 'react-router-dom';
import { PublicFooter, PublicNavbar } from '@/components/navigation';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#111827]">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
