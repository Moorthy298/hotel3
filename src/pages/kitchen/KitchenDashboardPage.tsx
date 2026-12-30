import { useMemo } from 'react'
import { BellRing, CheckCircle2, ChefHat, Clock, Flame } from 'lucide-react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader, StatCard } from '../../components/ui'

export function KitchenDashboardPage() {
  const orders = useStoredOrders()

  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Pending').length,
    [orders],
  )
  const pendingOrdersCount = useMemo(
    () =>
      orders.filter((o) => o.orderStatus === 'Pending' || o.orderStatus === 'Accepted').length,
    [orders],
  )
  const preparingCount = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Preparing').length,
    [orders],
  )
  const readyCount = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Ready').length,
    [orders],
  )
  const completedCount = useMemo(
    () =>
      orders.filter((o) => o.orderStatus === 'Served' || o.orderStatus === 'Completed').length,
    [orders],
  )

  const activeKitchenOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderStatus !== 'Served' && o.orderStatus !== 'Completed',
      ),
    [orders],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Overview"
        description="Real-time Kitchen Display System synchronized with Customer and Counter orders."
        badge={<Badge variant="warning">KDS Active</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="New Orders"
          value={String(newOrdersCount)}
          icon={<BellRing className="h-5 w-5 text-amber-600" />}
          iconBgClass="bg-amber-50"
        />
        <StatCard
          label="Pending Orders"
          value={String(pendingOrdersCount)}
          icon={<Flame className="h-5 w-5 text-orange-600" />}
          iconBgClass="bg-orange-50"
        />
        <StatCard
          label="Preparing Orders"
          value={String(preparingCount)}
          icon={<ChefHat className="h-5 w-5 text-sky-600" />}
          iconBgClass="bg-sky-50"
        />
        <StatCard
          label="Ready Orders"
          value={String(readyCount)}
          icon={<Clock className="h-5 w-5 text-emerald-600" />}
          iconBgClass="bg-emerald-50"
        />
        <StatCard
          label="Completed Orders"
          value={String(completedCount)}
          icon={<CheckCircle2 className="h-5 w-5 text-slate-600" />}
          iconBgClass="bg-slate-100"
        />
      </div>

      <KitchenQueueView
        orders={activeKitchenOrders}
        highlightNew
        emptyTitle="All kitchen queues are clear"
        emptyDescription="Incoming customer orders will appear here automatically."
      />
    </div>
  )
}
