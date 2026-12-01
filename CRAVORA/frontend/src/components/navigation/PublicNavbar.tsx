import { useState, type FormEvent } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button, SearchInput } from '@/components/common';
import { APP_ROUTES, ROLE_HOME_ROUTES } from '@/constants';
import { useAuth, useCart } from '@/hooks';
import { cn } from '@/utils';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: APP_ROUTES.HOME },
  { label: 'Restaurants', to: APP_ROUTES.RESTAURANTS },
  { label: 'About', to: APP_ROUTES.ABOUT },
];

export function PublicNavbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `${APP_ROUTES.RESTAURANTS}?q=${encodeURIComponent(trimmed)}` : APP_ROUTES.RESTAURANTS);
    setMobileMenuOpen(false);
  };

  const dashboardRoute = user ? ROLE_HOME_ROUTES[user.role] : APP_ROUTES.CUSTOMER_DASHBOARD;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <BrandLogo />
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === APP_ROUTES.HOME}
                className={({ isActive }) =>
                  cn(
                    'text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[#111827]',
                    isActive
                      ? 'text-[#F97316] underline decoration-2 underline-offset-8'
                      : 'text-[#6B7280]'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden lg:block w-full max-w-xs">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search restaurants or dishes..."
            ariaLabel="Search restaurants or dishes"
            onSubmit={() => handleSearch()}
          />
        </form>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            to={APP_ROUTES.CUSTOMER_CART}
            aria-label={`Shopping cart (${itemCount} items)`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-[#111827] hover:bg-gray-50 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            <span>Cart</span>
            <span className="tabular-nums text-xs font-semibold text-[#6B7280]">
              ({itemCount})
            </span>
          </Link>

          {isAuthenticated && user ? (
            <>
              <Link to={dashboardRoute}>
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => void logout()}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link to={APP_ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to={APP_ROUTES.REGISTER}>
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            to={APP_ROUTES.CUSTOMER_CART}
            aria-label={`Shopping cart (${itemCount} items)`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 text-[#111827]"
          >
            <ShoppingBag className="h-4 w-4 text-[#F97316]" />
            {itemCount > 0 && (
              <span className="ml-1 text-xs font-semibold tabular-nums">{itemCount}</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 text-[#111827] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search restaurants or dishes..."
              ariaLabel="Search restaurants or dishes"
              onSubmit={() => handleSearch()}
            />
          </form>
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === APP_ROUTES.HOME}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'bg-orange-50 text-[#F97316]' : 'text-[#111827] hover:bg-gray-50'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-4">
            {isAuthenticated && user ? (
              <>
                <Link to={dashboardRoute} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Dashboard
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
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to={APP_ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Login
                  </Button>
                </Link>
                <Link to={APP_ROUTES.REGISTER} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" fullWidth>
                    Register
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
