import { useNavigate } from 'react-router-dom'
import { LogOut, MonitorCheck } from 'lucide-react'
import { getCounterSession, logoutCounter } from '../counter/counterAuth'
import { COUNTER_NAV_ITEMS, PANEL_METADATA } from '../routes/navigationConfig'
import { ROUTES } from '../routes/routePaths'
import { Badge, Button } from '../components/ui'
import { DashboardShell } from './DashboardShell'

export function CounterLayout() {
  const navigate = useNavigate()
  const meta = PANEL_METADATA.counter
  const session = getCounterSession()

  const handleLogout = () => {
    logoutCounter()
    navigate(ROUTES.COUNTER.LOGIN, { replace: true })
  }

  return (
    <DashboardShell
      panelTitle={meta.name}
      panelSubtitle={meta.subtitle}
      panelBadgeText={session?.station ?? 'POS Station 01'}
      accentClass={meta.accentBgClass}
      navItems={COUNTER_NAV_ITEMS}
      headerActions={
        <Badge variant="success" dot className="hidden sm:inline-flex gap-1.5">
          <MonitorCheck className="h-3.5 w-3.5" />
          <span>Shift Active</span>
        </Badge>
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
