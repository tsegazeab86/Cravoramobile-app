import { Globe, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { useLanguage, useTheme } from '@/hooks';
import { BrandLogo } from './BrandLogo';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();
  const { language, toggleLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  return (
    <footer className="border-t border-gray-200 bg-white text-[#6B7280] dark:border-white/10 dark:bg-[#0D1117] dark:text-[#9CA3AF]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-xs font-semibold text-[#F97316]">{t('brandTagline')}</p>
            <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
              {t('footerDesc')}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:border-[#F97316]/50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
                <span>{language === 'en' ? 'English · አማርኛ' : 'አማርኛ · English'}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:border-[#F97316]/50 dark:border-white/15 dark:bg-[#171E2B] dark:text-[#F9FAFB] cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#D6A756]" aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
              {t('footerCustomer')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to={APP_ROUTES.HOME}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navHome')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.RESTAURANTS}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navRestaurants')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.CUSTOMER_CART}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navCart')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.CUSTOMER_ORDERS}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navOrders')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
              {t('footerCompany')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to={APP_ROUTES.ABOUT}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navAbout')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.REGISTER}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('partnerWithUs')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.ABOUT}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('footerHelp')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.LOGIN}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('navLogin')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
              {t('footerPortals')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to={APP_ROUTES.RESTAURANT_DASHBOARD}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('footerOwner')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.RIDER_DASHBOARD}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('footerRider')}
                </Link>
              </li>
              <li>
                <Link
                  to={APP_ROUTES.ADMIN_DASHBOARD}
                  className="savora-nav-link inline-block hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
                >
                  {t('footerAdmin')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-gray-200 pt-6 text-xs text-[#6B7280] dark:border-white/10 dark:text-[#9CA3AF] sm:flex-row sm:items-center">
          <p>© {currentYear} QuickBite. All rights reserved.</p>
          <p>Injibara &amp; Addis Ababa · Transparent ETB delivery</p>
        </div>
      </div>
    </footer>
  );
}
