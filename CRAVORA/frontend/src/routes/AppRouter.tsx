import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthLayout, PublicLayout } from '@/components/layout';
import { APP_ROUTES } from '@/constants';
import {
  AdminCategoriesPage,
  AdminDashboardPage,
  AdminOrdersPage,
  AdminReportsPage,
  AdminRestaurantsPage,
  AdminRidersPage,
  AdminSettingsPage,
  AdminUsersPage,
} from '@/pages/admin';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/pages/auth';
import {
  CartPage,
  CheckoutPage,
  CustomerDashboardPage,
  CustomerOrderDetailsPage,
  CustomerOrdersPage,
  CustomerProfilePage,
  CustomerReviewsPage,
  SavedAddressesPage,
} from '@/pages/customer';
import {
  AboutPage,
  HomePage,
  NotFoundPage,
  RestaurantDetailsPage,
  RestaurantsPage,
  UnauthorizedPage,
} from '@/pages/public';
import {
  RestaurantCategoriesPage,
  RestaurantDashboardPage,
  RestaurantMenuPage,
  RestaurantOrderDetailsPage,
  RestaurantOrdersPage,
  RestaurantProfilePage,
  RestaurantSalesPage,
} from '@/pages/restaurant';
import {
  RiderDashboardPage,
  RiderDeliveriesPage,
  RiderDeliveryDetailsPage,
  RiderHistoryPage,
  RiderProfilePage,
} from '@/pages/rider';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export function AppRouter() {
  return (
    <Routes>
      {/* Public Storefront Routes */}
      <Route element={<PublicLayout />}>
        <Route path={APP_ROUTES.HOME} element={<HomePage />} />
        <Route path={APP_ROUTES.RESTAURANTS} element={<RestaurantsPage />} />
        <Route path={APP_ROUTES.RESTAURANT_DETAILS} element={<RestaurantDetailsPage />} />
        <Route path={APP_ROUTES.ABOUT} element={<AboutPage />} />
        <Route path={APP_ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
        <Route path={APP_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
      </Route>

      {/* Authentication Routes */}
      <Route element={<AuthLayout />}>
        <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={APP_ROUTES.REGISTER} element={<RegisterPage />} />
        <Route path={APP_ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path={APP_ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
      </Route>

      {/* Protected Role-Based Portals */}
      <Route element={<ProtectedRoute />}>
        {/* Customer Portal */}
        <Route element={<RoleRoute allowedRoles={['CUSTOMER']} />}>
          <Route
            path="/customer"
            element={<Navigate to={APP_ROUTES.CUSTOMER_DASHBOARD} replace />}
          />
          <Route path={APP_ROUTES.CUSTOMER_DASHBOARD} element={<CustomerDashboardPage />} />
          <Route path={APP_ROUTES.CUSTOMER_CART} element={<CartPage />} />
          <Route path={APP_ROUTES.CUSTOMER_CHECKOUT} element={<CheckoutPage />} />
          <Route path={APP_ROUTES.CUSTOMER_ORDERS} element={<CustomerOrdersPage />} />
          <Route
            path={APP_ROUTES.CUSTOMER_ORDER_DETAILS}
            element={<CustomerOrderDetailsPage />}
          />
          <Route path={APP_ROUTES.CUSTOMER_PROFILE} element={<CustomerProfilePage />} />
          <Route path={APP_ROUTES.CUSTOMER_ADDRESSES} element={<SavedAddressesPage />} />
          <Route path={APP_ROUTES.CUSTOMER_REVIEWS} element={<CustomerReviewsPage />} />
        </Route>

        {/* Restaurant Owner Portal */}
        <Route element={<RoleRoute allowedRoles={['RESTAURANT_OWNER']} />}>
          <Route
            path="/restaurant"
            element={<Navigate to={APP_ROUTES.RESTAURANT_DASHBOARD} replace />}
          />
          <Route path={APP_ROUTES.RESTAURANT_DASHBOARD} element={<RestaurantDashboardPage />} />
          <Route path={APP_ROUTES.RESTAURANT_MENU} element={<RestaurantMenuPage />} />
          <Route
            path={APP_ROUTES.RESTAURANT_CATEGORIES}
            element={<RestaurantCategoriesPage />}
          />
          <Route path={APP_ROUTES.RESTAURANT_ORDERS} element={<RestaurantOrdersPage />} />
          <Route
            path={APP_ROUTES.RESTAURANT_ORDER_DETAILS}
            element={<RestaurantOrderDetailsPage />}
          />
          <Route path={APP_ROUTES.RESTAURANT_SALES} element={<RestaurantSalesPage />} />
          <Route path={APP_ROUTES.RESTAURANT_PROFILE} element={<RestaurantProfilePage />} />
        </Route>

        {/* Delivery Rider Portal */}
        <Route element={<RoleRoute allowedRoles={['DELIVERY_RIDER']} />}>
          <Route
            path="/rider"
            element={<Navigate to={APP_ROUTES.RIDER_DASHBOARD} replace />}
          />
          <Route path={APP_ROUTES.RIDER_DASHBOARD} element={<RiderDashboardPage />} />
          <Route path={APP_ROUTES.RIDER_DELIVERIES} element={<RiderDeliveriesPage />} />
          <Route
            path={APP_ROUTES.RIDER_DELIVERY_DETAILS}
            element={<RiderDeliveryDetailsPage />}
          />
          <Route path={APP_ROUTES.RIDER_HISTORY} element={<RiderHistoryPage />} />
          <Route path={APP_ROUTES.RIDER_PROFILE} element={<RiderProfilePage />} />
        </Route>

        {/* Super Admin Portal */}
        <Route element={<RoleRoute allowedRoles={['SUPER_ADMIN']} />}>
          <Route
            path="/admin"
            element={<Navigate to={APP_ROUTES.ADMIN_DASHBOARD} replace />}
          />
          <Route path={APP_ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
          <Route path={APP_ROUTES.ADMIN_USERS} element={<AdminUsersPage />} />
          <Route path={APP_ROUTES.ADMIN_RESTAURANTS} element={<AdminRestaurantsPage />} />
          <Route path={APP_ROUTES.ADMIN_RIDERS} element={<AdminRidersPage />} />
          <Route path={APP_ROUTES.ADMIN_ORDERS} element={<AdminOrdersPage />} />
          <Route path={APP_ROUTES.ADMIN_CATEGORIES} element={<AdminCategoriesPage />} />
          <Route path={APP_ROUTES.ADMIN_REPORTS} element={<AdminReportsPage />} />
          <Route path={APP_ROUTES.ADMIN_SETTINGS} element={<AdminSettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
