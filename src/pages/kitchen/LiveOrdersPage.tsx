import { useMemo } from 'react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader } from '../../components/ui'

export function LiveOrdersPage() {
  const orders = useStoredOrders()
  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderStatus !== 'Served' && o.orderStatus !== 'Completed',
      ),
    [orders],
  )
  const newCount = activeOrders.filter((o) => o.orderStatus === 'Pending').length

  return (
    <div className="space-y-6">
      <PageHeader
        title="New & Live Orders"
        description="All incoming and active kitchen tickets sorted by order time."
        badge={<Badge variant="warning">{newCount} New Incoming</Badge>}
      />

      <KitchenQueueView
        orders={activeOrders}
        highlightNew
        emptyTitle="No active orders in queue"
        emptyDescription="New customer orders placed from tables will appear here immediately."
      />
    </div>
  )
}
