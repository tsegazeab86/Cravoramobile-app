import { useState, type FormEvent } from 'react';
import { Globe, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Button, SearchInput } from '@/components/common';
import { APP_ROUTES, ROLE_HOME_ROUTES } from '@/constants';
import { useAuth, useCart, useLanguage, useTheme } from '@/hooks';
import { cn } from '@/utils';
import { BrandLogo } from './BrandLogo';

export function PublicNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const ordersRoute =
    user?.role === 'RESTAURANT_OWNER'
      ? APP_ROUTES.RESTAURANT_ORDERS
      : user?.role === 'DELIVERY_RIDER'
        ? APP_ROUTES.RIDER_DELIVERIES
        : user?.role === 'SUPER_ADMIN'
          ? APP_ROUTES.ADMIN_ORDERS
          : APP_ROUTES.CUSTOMER_ORDERS;

  const navLinks = [
    { label: t('navHome'), to: APP_ROUTES.HOME, exact: true },
    { label: t('navRestaurants'), to: APP_ROUTES.RESTAURANTS },
    { label: t('navDeals'), to: `${APP_ROUTES.HOME}#deals`, isHash: true },
    { label: t('navOrders'), to: ordersRoute },
    { label: t('navAbout'), to: APP_ROUTES.ABOUT },
  ];

  const handleSearch = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(
      trimmed
        ? `${APP_ROUTES.RESTAURANTS}?q=${encodeURIComponent(trimmed)}`
        : APP_ROUTES.RESTAURANTS
    );
    setMobileMenuOpen(false);
  };

  const handleDealsClick = (event: React.MouseEvent) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname !== APP_ROUTES.HOME) {
      navigate(`${APP_ROUTES.HOME}#deals`);
      setTimeout(() => {
        document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const dashboardRoute = user ? ROLE_HOME_ROUTES[user.role] : APP_ROUTES.CUSTOMER_DASHBOARD;

  return (
    <header className="savora-glass sticky top-0 z-40 border-b border-gray-200/80 shadow-[0_1px_16px_-6px_rgba(17,24,39,0.12)] dark:border-white/10 dark:shadow-[0_1px_20px_-6px_rgba(0,0,0,0.65)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 lg:gap-7">
          <BrandLogo />
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
            {navLinks.map((link) =>
              link.isHash ? (
                <a
                  key={link.to}
                  href={link.to}
                  onClick={handleDealsClick}
                  className={cn(
                    'savora-nav-link text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111827] dark:hover:text-[#F9FAFB]',
                    location.hash === '#deals'
                      ? 'text-[#F97316]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  )}
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.exact}
                  className={({ isActive }) =>
                    cn(
                      'savora-nav-link text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111827] dark:hover:text-[#F9FAFB]',
                      isActive && location.hash !== '#deals'
                        ? 'text-[#F97316]'
                        : 'text-[#6B7280] dark:text-[#9CA3AF]'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden xl:block w-full max-w-[230px]">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t('heroSearchPlaceholder')}
            ariaLabel={t('heroSearchPlaceholder')}
            onSubmit={() => handleSearch()}
          />
        </form>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Amharic' : 'Switch language to English'}
            className="savora-btn-tactile inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#F97316]/50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
            <span>{language === 'en' ? 'EN / አማ' : 'አማ / EN'}</span>
          </button>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="savora-btn-tactile inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-gray-200 bg-white/90 text-[#111827] hover:border-[#F97316]/50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#D6A756]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#111827]" aria-hidden="true" />
            )}
          </button>

          {/* Cart Drawer Trigger */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping cart (${itemCount} items)`}
            data-tooltip="View cart"
            className="savora-btn-tactile savora-tooltip group inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-gray-200 bg-white/90 px-3 py-1.5 text-sm font-medium text-[#111827] shadow-2xs hover:border-[#F97316]/55 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag
              className="savora-icon-bounce h-4 w-4 text-[#F97316]"
              aria-hidden="true"
            />
            <span>{t('navCart')}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F97316] px-1.5 text-[11px] font-bold text-white tabular-nums">
              {itemCount}
            </span>
          </button>

          {isAuthenticated && user ? (
            <>
              <Link to={dashboardRoute}>
                <Button variant="outline" size="sm">
                  {t('navDashboard')}
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => void logout()}>
                {t('navSignOut')}
              </Button>
            </>
          ) : (
            <>
              <Link to={APP_ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">
                  {t('navLogin')}
                </Button>
              </Link>
              <Link to={APP_ROUTES.REGISTER}>
                <Button variant="primary" size="sm">
                  {t('navRegister')}
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-gray-200 bg-white/90 text-[#111827] dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4 text-[#D6A756]" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Shopping cart (${itemCount} items)`}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white/90 px-2.5 text-[#111827] dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F97316]" />
            {itemCount > 0 && (
              <span className="text-xs font-bold tabular-nums text-[#F97316]">{itemCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-gray-200 bg-white/90 text-[#111827] dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="savora-fade-up border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#0D1117]/95 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t('heroSearchPlaceholder')}
              ariaLabel={t('heroSearchPlaceholder')}
              onSubmit={() => handleSearch()}
            />
          </form>
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) =>
              link.isHash ? (
                <a
                  key={link.to}
                  href={link.to}
                  onClick={handleDealsClick}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10"
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.exact}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-orange-50 text-[#F97316] dark:bg-[#F97316]/15'
                        : 'text-[#111827] hover:bg-gray-100 dark:text-[#F9FAFB] dark:hover:bg-white/10'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-white/10">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#111827] dark:border-white/15 dark:text-[#F9FAFB] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#F97316]" />
              <span>{language === 'en' ? 'Switch to አማርኛ' : 'Switch to English'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#111827] dark:border-white/15 dark:text-[#F9FAFB] cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-[#D6A756]" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-gray-200 pt-4 dark:border-white/10">
            {isAuthenticated && user ? (
              <>
                <Link to={dashboardRoute} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" fullWidth>
                    {t('navDashboard')}
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => {
                    void logout();
                    setMobileMenuOpen(false);
                  }}
                >
                  {t('navSignOut')}
                </Button>
              </>
            ) : (
              <>
                <Link to={APP_ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" fullWidth>
                    {t('navLogin')}
                  </Button>
                </Link>
                <Link to={APP_ROUTES.REGISTER} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" fullWidth>
                    {t('navRegister')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
