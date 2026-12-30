import { Link, NavLink, Outlet } from 'react-router-dom'
import { Armchair, ArrowLeft, Globe, ShoppingBag } from 'lucide-react'
import { CustomerProvider } from '../customer/CustomerProvider'
import { getCustomerTranslations } from '../customer/translations'
import { useCustomerSession } from '../customer/useCustomerSession'
import { CUSTOMER_BOTTOM_NAV_ITEMS } from '../routes/navigationConfig'
import { ROUTES } from '../routes/routePaths'
import { cn } from '../utils/cn'
import { RestaurantBrand } from '../components/common'

function CustomerMobileFrame() {
  const { selectedLanguageCode, selectedTableNumber, tableDetectedFromUrl, cartCount } =
    useCustomerSession()
  const t = getCustomerTranslations(selectedLanguageCode)

  return (
    <div className="min-h-dvh bg-brand-bg sm:py-6 sm:px-4 print:bg-white print:p-0">
      {/* Subtle desktop helper bar to navigate back to System Portal */}
      <div className="mx-auto mb-3 hidden max-w-2xl items-center justify-between px-1 text-xs text-brand-muted sm:flex print:hidden">
        <Link
          to={ROUTES.PORTAL}
          className="inline-flex items-center gap-1 font-medium text-brand-accent hover:text-brand-accent-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>System Portal</span>
        </Link>
        <span>Customer Ordering View</span>
      </div>

      {/* Mobile-First Guest Shell */}
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col bg-white sm:min-h-[calc(100dvh-4.5rem)] sm:rounded-3xl sm:border sm:border-brand-border sm:shadow-lg overflow-hidden print:min-h-0 print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Sticky Top Mobile Header */}
        <header className="sticky top-0 z-30 border-b border-brand-border bg-white/95 px-4 py-3 backdrop-blur-xs print:hidden">
          <div className="flex items-center justify-between gap-2">
            <Link to={ROUTES.CUSTOMER.ROOT} className="min-w-0">
              <RestaurantBrand compact subtitle={t.headerSubtitle} />
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                to={ROUTES.CUSTOMER.ROOT}
                title={
                  tableDetectedFromUrl
                    ? 'Table detected from external QR URL'
                    : 'Select dining table'
                }
                className="inline-flex items-center gap-1 rounded-full border border-brand-primary/30 bg-brand-primary-soft px-2.5 py-1 text-xs font-semibold text-[#C2410C] hover:bg-brand-primary/15"
              >
                <Armchair className="h-3.5 w-3.5 text-brand-primary" />
                <span>{selectedTableNumber ?? 'No Table'}</span>
              </Link>

              <Link
                to={ROUTES.CUSTOMER.ROOT}
                aria-label="Selected language"
                className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-2.5 py-1 text-xs font-semibold text-brand-muted hover:bg-brand-surface-soft"
              >
                <Globe className="h-3.5 w-3.5 text-brand-accent" />
                <span>{selectedLanguageCode === 'ta' ? 'தமிழ்' : 'EN'}</span>
              </Link>

              <Link
                to={ROUTES.CUSTOMER.CART}
                aria-label="Open cart"
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary text-white hover:bg-brand-primary-hover"
              >
                <ShoppingBag className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-secondary px-1 text-[10px] font-bold text-brand-ink tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>

        {/* Guest Page Content */}
        <main className="flex-1 px-4 py-5 pb-28 print:p-0">
          <Outlet />
        </main>

        {/* Sticky Mobile Bottom Tab Bar */}
        <nav
          aria-label="Customer panel navigation"
          className="sticky bottom-0 z-30 border-t border-brand-border bg-white/95 px-2 py-1.5 backdrop-blur-xs print:hidden"
        >
          <div className="grid grid-cols-5 gap-1">
            {CUSTOMER_BOTTOM_NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isCart = item.id === 'cust-cart'
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors',
                      isActive
                        ? 'bg-brand-primary-soft text-[#C2410C] font-semibold'
                        : 'text-brand-muted hover:bg-brand-surface-soft hover:text-brand-ink',
                    )
                  }
                >
                  <div className="relative">
                    <Icon className="h-4 w-4" />
                    {isCart && cartCount > 0 && (
                      <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand-primary px-1 text-[9px] font-bold text-white tabular-nums">
                        {cartCount}
                      </span>
                    )}
                  </div>
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}

export function CustomerLayout() {
  return (
    <CustomerProvider>
      <CustomerMobileFrame />
    </CustomerProvider>
  )
}
