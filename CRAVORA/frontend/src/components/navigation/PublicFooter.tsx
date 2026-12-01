import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { BrandLogo } from './BrandLogo';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-[#111827] text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo inverted />
            <p className="text-sm leading-relaxed text-gray-400">
              Curated neighborhood kitchens, transparent delivery tracking, and modern operations
              tools for restaurants and riders.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to={APP_ROUTES.HOME} className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.RESTAURANTS} className="hover:text-white transition-colors">
                  Browse Restaurants
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.ABOUT} className="hover:text-white transition-colors">
                  About CRAVORA
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.CUSTOMER_CART} className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Account</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to={APP_ROUTES.LOGIN} className="hover:text-white transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.REGISTER} className="hover:text-white transition-colors">
                  Create customer account
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.FORGOT_PASSWORD} className="hover:text-white transition-colors">
                  Reset password
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.CUSTOMER_ORDERS} className="hover:text-white transition-colors">
                  Order history
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Portals</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to={APP_ROUTES.RESTAURANT_DASHBOARD}
                  className="hover:text-white transition-colors"
                >
                  Restaurant Owner Portal
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.RIDER_DASHBOARD} className="hover:text-white transition-colors">
                  Delivery Rider Portal
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.ADMIN_DASHBOARD} className="hover:text-white transition-colors">
                  Operations Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-gray-800 pt-6 text-xs text-gray-400 sm:flex-row sm:items-center">
          <p>© {currentYear} CRAVORA. All rights reserved.</p>
          <p>Built for reliable local food delivery.</p>
        </div>
      </div>
    </footer>
  );
}
