import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AdminProtectedRoute } from '../admin/AdminProtectedRoute'
import { CounterProtectedRoute } from '../counter/CounterProtectedRoute'
import { KitchenProtectedRoute } from '../kitchen/KitchenProtectedRoute'
import {
  AdminLayout,
  CounterLayout,
  CustomerLayout,
  KitchenLayout,
} from '../layouts'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PortalHomePage } from '../pages/PortalHomePage'
import {
  AdminDashboardPage,
  AdminLoginPage,
  AdminSettingsPage,
  CategoryManagementPage,
  FoodManagementPage,
  MenuManagementPage,
  PriceManagementPage,
  ReportsPage,
  TableMonitoringPage,
} from '../pages/admin'
import {
  BillingPage,
  CounterDashboardPage,
  CounterLoginPage,
  PaymentHistoryPage,
  PaymentManagementPage,
  TableOverviewPage,
} from '../pages/counter'
import {
  BillPage,
  CartPage,
  CheckoutPage,
  FoodMenuPage,
  LanguageSelectionPage,
  OrderConfirmationPage,
  TableSelectionPage,
  WelcomePage,
} from '../pages/customer'
import {
  CompletedOrdersPage,
  KitchenDashboardPage,
  KitchenLoginPage,
  KitchenSettingsPage,
  LiveOrdersPage,
  PendingOrdersPage,
  PreparingOrdersPage,
  ReadyOrdersPage,
} from '../pages/kitchen'
import { ROUTES } from './routePaths'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path={ROUTES.PORTAL} element={<PortalHomePage />} />

        {/* 1. Customer Panel */}
        <Route path={ROUTES.CUSTOMER.ROOT} element={<CustomerLayout />}>
          <Route index element={<WelcomePage />} />
          <Route path="welcome" element={<WelcomePage />} />
          <Route path="language" element={<LanguageSelectionPage />} />
          <Route path="tables" element={<TableSelectionPage />} />
          <Route path="menu" element={<FoodMenuPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="bill" element={<BillPage />} />
        </Route>

        {/* 2. Admin Panel (Protected) */}
        <Route path={ROUTES.ADMIN.LOGIN} element={<AdminLoginPage />} />
        <Route
          path={ROUTES.ADMIN.ROOT}
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.ADMIN.DASHBOARD} replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="foods" element={<FoodManagementPage />} />
          <Route path="categories" element={<CategoryManagementPage />} />
          <Route path="prices" element={<PriceManagementPage />} />
          <Route path="menu-management" element={<MenuManagementPage />} />
          <Route path="schedules" element={<Navigate to={ROUTES.ADMIN.MENU_MANAGEMENT} replace />} />
          <Route path="tables" element={<TableMonitoringPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* 3. Counter Panel (Protected) */}
        <Route path={ROUTES.COUNTER.LOGIN} element={<CounterLoginPage />} />
        <Route
          path={ROUTES.COUNTER.ROOT}
          element={
            <CounterProtectedRoute>
              <CounterLayout />
            </CounterProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.COUNTER.DASHBOARD} replace />} />
          <Route path="dashboard" element={<CounterDashboardPage />} />
          <Route path="tables" element={<TableOverviewPage />} />
          <Route path="table-status" element={<Navigate to={ROUTES.COUNTER.TABLE_OVERVIEW} replace />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="payment-management" element={<PaymentManagementPage />} />
          <Route path="payments" element={<PaymentHistoryPage />} />
          <Route path="orders" element={<Navigate to={ROUTES.COUNTER.PAYMENTS} replace />} />
        </Route>

        {/* 4. Kitchen Panel (Protected) */}
        <Route path={ROUTES.KITCHEN.LOGIN} element={<KitchenLoginPage />} />
        <Route
          path={ROUTES.KITCHEN.ROOT}
          element={
            <KitchenProtectedRoute>
              <KitchenLayout />
            </KitchenProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.KITCHEN.DASHBOARD} replace />} />
          <Route path="dashboard" element={<KitchenDashboardPage />} />
          <Route path="orders" element={<LiveOrdersPage />} />
          <Route path="live" element={<Navigate to={ROUTES.KITCHEN.ORDERS} replace />} />
          <Route path="pending" element={<PendingOrdersPage />} />
          <Route path="preparing" element={<PreparingOrdersPage />} />
          <Route path="ready" element={<ReadyOrdersPage />} />
          <Route path="served" element={<CompletedOrdersPage />} />
          <Route path="completed" element={<Navigate to={ROUTES.KITCHEN.SERVED_ORDERS} replace />} />
          <Route path="settings" element={<KitchenSettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
