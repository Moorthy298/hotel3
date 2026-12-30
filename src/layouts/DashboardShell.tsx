import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowLeftRight, Menu, X } from 'lucide-react'
import type { NavItemConfig } from '../types'
import { cn } from '../utils/cn'
import { ROUTES } from '../routes/routePaths'
import { ActiveSchedulePill, RestaurantBrand } from '../components/common'
import { Badge } from '../components/ui'

export interface DashboardShellProps {
  panelTitle: string
  panelSubtitle: string
  panelBadgeText: string
  accentClass: string
  navItems: NavItemConfig[]
  headerActions?: ReactNode
  sidebarFooter?: ReactNode
}

export function DashboardShell({
  panelTitle,
  panelSubtitle,
  panelBadgeText,
  accentClass,
  navItems,
  headerActions,
  sidebarFooter,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label={`${panelTitle} navigation`}>
      {navItems.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.id}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      isActive ? 'text-brand-secondary' : 'text-slate-400 group-hover:text-slate-700',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badgeText && (
                  <span
                    className={cn(
                      'ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-slate-200/80 text-slate-700',
                    )}
                  >
                    {item.badgeText}
                  </span>
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-slate-200/80 px-4 py-4">
        <RestaurantBrand subtitle={panelTitle} />
        <div className="mt-3 flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', accentClass)} />
          <span className="text-xs font-medium text-slate-600">{panelSubtitle}</span>
        </div>
      </div>

      {renderNavLinks(onNavigate)}

      <div className="border-t border-slate-200/80 p-3 space-y-2">
        {sidebarFooter}
        <Link
          to={ROUTES.PORTAL}
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Switch System Panel</span>
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-brand-bg text-brand-ink flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:sticky lg:top-0 lg:h-dvh">
        {sidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <Badge variant="neutral">{panelBadgeText}</Badge>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                    {panelTitle}
                  </span>
                  <Badge variant="neutral" className="hidden sm:inline-flex">
                    {panelBadgeText}
                  </Badge>
                </div>
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {panelSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:block">
                <ActiveSchedulePill />
              </div>
              {headerActions}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}


