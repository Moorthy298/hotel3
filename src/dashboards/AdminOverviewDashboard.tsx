import { Link } from 'react-router-dom'
import {
  Armchair,
  ArrowRight,
  CalendarClock,
  Clock,
  DollarSign,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import { restaurantConfig } from '../config/restaurantConfig'
import { mockAdminKpis, mockOrders, mockTables } from '../data'
import { ROUTES } from '../routes/routePaths'
import type { AsyncViewMode, Order } from '../types'
import { formatCurrency, formatMinutesLabel } from '../utils/format'
import { formatScheduleWindow, getActiveMenuSchedule } from '../utils/schedule'
import { StatusBadge } from '../components/common'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardGridSkeleton,
  DataTable,
  EmptyState,
  StatCard,
  type TableColumn,
} from '../components/ui'

const KPI_ICONS = [
  <DollarSign key="rev" className="h-5 w-5 text-emerald-600" />,
  <ShoppingBag key="ord" className="h-5 w-5 text-indigo-600" />,
  <Armchair key="tbl" className="h-5 w-5 text-amber-600" />,
  <Clock key="prep" className="h-5 w-5 text-sky-600" />,
]

const KPI_ICON_BGS = [
  'bg-brand-success-soft',
  'bg-brand-accent-soft',
  'bg-brand-secondary-soft',
  'bg-sky-50',
]

export function AdminOverviewDashboard({ viewMode }: { viewMode: AsyncViewMode }) {
  const activeSchedule = getActiveMenuSchedule(restaurantConfig.menuSchedules)
  const occupiedCount = mockTables.filter((t) => t.status === 'occupied' || t.status === 'billing').length

  const orderColumns: TableColumn<Order>[] = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (row) => <span className="font-mono font-semibold text-slate-900">{row.orderNumber}</span>,
    },
    {
      key: 'table',
      header: 'Table',
      render: (row) => <Badge variant="neutral">{row.tableNumber}</Badge>,
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => <span>{row.items.length} items</span>,
    },
    {
      key: 'status',
      header: 'Kitchen Status',
      render: (row) => <StatusBadge domain="order" value={row.status} />,
    },
    {
      key: 'elapsed',
      header: 'Elapsed',
      render: (row) => <span className="text-slate-500">{formatMinutesLabel(row.elapsedMinutes)}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
  ]

  if (viewMode === 'loading') {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={4} />
        <DataTable columns={orderColumns} data={[]} keyExtractor={(o) => o.id} isLoading />
      </div>
    )
  }

  if (viewMode === 'empty') {
    return (
      <EmptyState
        title="No dashboard telemetry yet"
        description="Operational metrics, live table counts, and order analytics will appear here once Supabase or live POS events are connected."
        action={
          <Link to={ROUTES.ADMIN.FOODS}>
            <Button variant="primary">Review Menu Catalog</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {mockAdminKpis.map((kpi, idx) => (
          <StatCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            changeLabel={kpi.changeLabel}
            trend={kpi.trend}
            icon={KPI_ICONS[idx]}
            iconBgClass={KPI_ICON_BGS[idx]}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent Order Activity</CardTitle>
              <CardDescription>Snapshot across dine-in tables (Mock Data)</CardDescription>
            </div>
            <Link to={ROUTES.ADMIN.REPORTS}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                View Reports
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <DataTable
              columns={orderColumns}
              data={mockOrders.slice(0, 5)}
              keyExtractor={(o) => o.id}
              className="border-0 rounded-none shadow-none"
            />
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Active Service Schedule</CardTitle>
                <CardDescription>Loaded from centralized settings</CardDescription>
              </div>
              <CalendarClock className="h-5 w-5 text-indigo-600" />
            </CardHeader>
            <CardContent className="space-y-3">
              {activeSchedule ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{activeSchedule.name}</span>
                    <Badge variant="success" dot>Live Window</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{activeSchedule.description}</p>
                  <p className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
                    {formatScheduleWindow(activeSchedule)}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">No active service window right now.</p>
              )}
              <Link to={ROUTES.ADMIN.SCHEDULES} className="block">
                <Button variant="outline" size="sm" fullWidth>
                  Manage Menu Schedules
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Quick Shortcuts</CardTitle>
                <CardDescription>{occupiedCount} tables currently occupied</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2">
              <Link to={ROUTES.ADMIN.FOODS}>
                <Button variant="outline" size="sm" fullWidth leftIcon={<UtensilsCrossed className="h-4 w-4" />}>
                  Food Catalog ({restaurantConfig.branchCode})
                </Button>
              </Link>
              <Link to={ROUTES.ADMIN.TABLES}>
                <Button variant="outline" size="sm" fullWidth leftIcon={<Armchair className="h-4 w-4" />}>
                  Floor & Table Monitor
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

