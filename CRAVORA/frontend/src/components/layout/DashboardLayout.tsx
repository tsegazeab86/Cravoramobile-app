import { useState, type ReactNode } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SearchInput } from '@/components/common';
import { BrandLogo, Breadcrumbs, type BreadcrumbItem } from '@/components/navigation';
import { APP_ROUTES, ROLE_LABELS } from '@/constants';
import { useAsyncData, useAuth, useTheme } from '@/hooks';
import { notificationService } from '@/services/api';
import { cn, formatDateTime } from '@/utils';

export interface DashboardNavItem {
  label: string;
  to: string;
  icon: ReactNode;
  end?: boolean;
}

export interface DashboardLayoutProps {
  portalTitle: string;
  navItems: DashboardNavItem[];
  breadcrumbs: BreadcrumbItem[];
  profileRoute: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
}

export function DashboardLayout({
  portalTitle,
  navItems,
  breadcrumbs,
  profileRoute,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const notificationsQuery = useAsyncData(
    async () => {
      const res = await notificationService.listNotifications();
      return res.data;
    },
    [],
    Boolean(user)
  );

  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleSignOut = async () => {
    await logout();
    navigate(APP_ROUTES.LOGIN);
  };

  return (
    <div className="flex min-h-screen bg-[#FFF7ED] text-[#111827] dark:bg-[#0D1117] dark:text-[#F9FAFB]">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-gray-200 bg-white transition-[width] duration-150 shrink-0 dark:border-white/10 dark:bg-[#171E2B]',
          sidebarCollapsed ? 'w-20' : 'w-64'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 dark:border-white/10">
          <BrandLogo compact={sidebarCollapsed} />
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/10 dark:hover:text-[#F9FAFB] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="border-b border-gray-100 px-4 py-3 dark:border-white/10">
            <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">{portalTitle}</p>
          </div>
        )}

        <nav aria-label={`${portalTitle} navigation`} className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-orange-50 text-[#F97316] dark:bg-[#F97316]/15'
                    : 'text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/10 dark:hover:text-[#F9FAFB]',
                  sidebarCollapsed && 'justify-center px-2'
                )
              }
            >
              <span className="shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-3 dark:border-white/10">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#6B7280] hover:bg-gray-100 hover:text-[#DC2626] dark:text-[#9CA3AF] dark:hover:bg-white/10 transition-colors cursor-pointer',
              sidebarCollapsed && 'justify-center px-2'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0D1117]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl dark:bg-[#171E2B]">
            <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 dark:border-white/10">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 dark:text-[#9CA3AF] dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-gray-100 px-4 py-3 dark:border-white/10">
              <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">{portalTitle}</p>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-orange-50 text-[#F97316] dark:bg-[#F97316]/15'
                        : 'text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/10 dark:hover:text-[#F9FAFB]'
                    )
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="savora-glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gray-200 px-4 sm:px-6 lg:px-8 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-[#111827] dark:border-white/15 dark:text-[#F9FAFB] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 truncate">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onSearchChange && (
              <div className="hidden md:block w-64">
                <SearchInput
                  value={searchValue ?? ''}
                  onChange={onSearchChange}
                  placeholder={searchPlaceholder}
                  ariaLabel={searchPlaceholder}
                />
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-[#111827] hover:bg-gray-50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] dark:hover:bg-white/10 cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4 text-[#D6A756]" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-[#111827] hover:bg-gray-50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] dark:hover:bg-white/10 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-lg dark:border-white/15 dark:bg-[#171E2B]">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 dark:border-white/10">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Notifications
                    </h3>
                    <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                      {unreadCount} unread
                    </span>
                  </div>
                  <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto">
                    {notificationsQuery.isLoading ? (
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        Loading notifications...
                      </p>
                    ) : notificationsQuery.error ? (
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        {notificationsQuery.error.message}
                      </p>
                    ) : notifications.length === 0 ? (
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        No notifications yet. Live updates will appear once connected.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            'rounded-lg border p-2.5 text-xs',
                            item.isRead
                              ? 'border-gray-100 bg-white dark:border-white/10 dark:bg-[#0D1117]'
                              : 'border-orange-200 bg-orange-50/40 dark:border-[#F97316]/30 dark:bg-[#F97316]/10'
                          )}
                        >
                          <p className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[#6B7280] dark:text-[#9CA3AF]">{item.message}</p>
                          <p className="mt-1 text-[11px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                            {formatDateTime(item.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileMenuOpen}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-[#111827] hover:bg-gray-50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] dark:hover:bg-white/10 cursor-pointer"
              >
                <UserIcon className="h-4 w-4 text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {user?.fullName ?? 'Account'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-white/15 dark:bg-[#171E2B]">
                  <div className="border-b border-gray-100 px-3 py-2 dark:border-white/10">
                    <p className="truncate text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      {user?.fullName ?? 'Unauthenticated session'}
                    </p>
                    <p className="truncate text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      {user ? ROLE_LABELS[user.role] : 'Sign in required'}
                    </p>
                  </div>
                  <Link
                    to={profileRoute}
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-sm text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10"
                  >
                    Profile settings
                  </Link>
                  <Link
                    to={APP_ROUTES.HOME}
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10"
                  >
                    Public storefront
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
