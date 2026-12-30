import { useNavigate } from 'react-router-dom'
import { LogOut, ShieldCheck } from 'lucide-react'
import { getAdminSession, logoutAdmin } from '../admin/adminAuth'
import { ADMIN_NAV_ITEMS, PANEL_METADATA } from '../routes/navigationConfig'
import { ROUTES } from '../routes/routePaths'
import { Badge, Button } from '../components/ui'
import { DashboardShell } from './DashboardShell'

export function AdminLayout() {
  const navigate = useNavigate()
  const meta = PANEL_METADATA.admin
  const session = getAdminSession()

  const handleLogout = () => {
    logoutAdmin()
    navigate(ROUTES.ADMIN.LOGIN, { replace: true })
  }

  return (
    <DashboardShell
      panelTitle={meta.name}
      panelSubtitle={meta.subtitle}
      panelBadgeText={session?.name ?? 'Admin Access'}
      accentClass={meta.accentBgClass}
      navItems={ADMIN_NAV_ITEMS}
      headerActions={
        <Badge variant="info" className="hidden sm:inline-flex gap-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Prakash Restaurant Cloud</span>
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

