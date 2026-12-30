import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, LogOut, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react'
import { useStoredOrders } from '../hooks/useStoredOrders'
import { getKitchenSession, logoutKitchen } from '../kitchen/kitchenAuth'
import { KITCHEN_NAV_ITEMS, PANEL_METADATA } from '../routes/navigationConfig'
import { ROUTES } from '../routes/routePaths'
import {
  getAlreadyNotifiedOrderIds,
  getKitchenSettings,
  markOrdersAsNotified,
  playKitchenNotificationChime,
  saveKitchenSettings,
} from '../utils/kitchenHelpers'
import { Badge, Button } from '../components/ui'
import { DashboardShell } from './DashboardShell'

export function KitchenLayout() {
  const navigate = useNavigate()
  const meta = PANEL_METADATA.kitchen
  const session = getKitchenSession()
  const orders = useStoredOrders()

  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    () => getKitchenSettings().soundEnabled,
  )
  const [isFullscreen, setIsFullscreen] = useState(false)

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Pending'),
    [orders],
  )

  useEffect(() => {
    if (pendingOrders.length === 0) return
    const notified = getAlreadyNotifiedOrderIds()
    const unseen = pendingOrders.filter((o) => !notified.has(o.orderId))
    if (unseen.length > 0) {
      if (soundEnabled) {
        playKitchenNotificationChime()
      }
      markOrdersAsNotified(unseen.map((o) => o.orderId))
    }
  }, [pendingOrders, soundEnabled])

  const navItemsWithCounts = useMemo(
    () =>
      KITCHEN_NAV_ITEMS.map((item) => {
        if (item.id === 'kitchen-new') {
          return { ...item, badgeText: String(pendingOrders.length) }
        }
        if (item.id === 'kitchen-pending') {
          const count = orders.filter(
            (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Accepted',
          ).length
          return { ...item, badgeText: String(count) }
        }
        if (item.id === 'kitchen-preparing') {
          const count = orders.filter((o) => o.orderStatus === 'Preparing').length
          return { ...item, badgeText: String(count) }
        }
        if (item.id === 'kitchen-ready') {
          const count = orders.filter((o) => o.orderStatus === 'Ready').length
          return { ...item, badgeText: String(count) }
        }
        return item
      }),
    [orders, pendingOrders.length],
  )

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    const current = getKitchenSettings()
    saveKitchenSettings({ ...current, soundEnabled: next })
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
        setIsFullscreen(true)
      } else {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser
    }
  }

  const handleLogout = () => {
    logoutKitchen()
    navigate(ROUTES.KITCHEN.LOGIN, { replace: true })
  }

  return (
    <DashboardShell
      panelTitle={meta.name}
      panelSubtitle={meta.subtitle}
      panelBadgeText={session?.station ?? 'KDS Live'}
      accentClass={meta.accentBgClass}
      navItems={navItemsWithCounts}
      headerActions={
        <div className="flex items-center gap-2">
          <Badge variant={pendingOrders.length > 0 ? 'warning' : 'neutral'} className="gap-1">
            <Bell className="h-3.5 w-3.5" />
            <span>{pendingOrders.length} New</span>
          </Badge>

          <Button
            variant="outline"
            size="sm"
            aria-label={soundEnabled ? 'Mute notifications' : 'Enable notification sound'}
            onClick={toggleSound}
            leftIcon={
              soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )
            }
          >
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            aria-label="Toggle fullscreen kitchen mode"
            onClick={toggleFullscreen}
            leftIcon={
              isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )
            }
            className="hidden sm:inline-flex"
          >
            {isFullscreen ? 'Exit Full' : 'Full Screen'}
          </Button>
        </div>
      }
      sidebarFooter={
        <Button
          variant="outline"
          size="sm"
          fullWidth
          leftIcon={<LogOut className="h-3.5 w-3.5 text-rose-600" />}
          onClick={handleLogout}
          className="text-rose-700 border-rose-200 hover:bg-rose-50"
        >
          Logout
        </Button>
      }
    />
  )
}
