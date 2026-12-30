import { useMemo } from 'react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader } from '../../components/ui'

export function PendingOrdersPage() {
  const orders = useStoredOrders()
  const pendingOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Accepted',
      ),
    [orders],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pending & Accepted Orders"
        description="Tickets waiting for acceptance or ready to begin station cooking."
        badge={<Badge variant="warning">{pendingOrders.length} Waiting</Badge>}
      />

      <KitchenQueueView
        orders={pendingOrders}
        highlightNew
        emptyTitle="No pending orders"
        emptyDescription="All incoming tickets have moved to preparation."
      />
    </div>
  )
}
