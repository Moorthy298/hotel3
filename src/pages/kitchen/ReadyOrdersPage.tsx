import { useMemo } from 'react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader } from '../../components/ui'

export function ReadyOrdersPage() {
  const orders = useStoredOrders()
  const readyOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Ready'),
    [orders],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ready Orders"
        description="Dishes staged at the kitchen pass awaiting runner delivery to tables."
        badge={<Badge variant="success">{readyOrders.length} Ready</Badge>}
      />

      <KitchenQueueView
        orders={readyOrders}
        emptyTitle="No orders waiting at the pass"
        emptyDescription="Mark preparing tickets as Ready when dishes are plated."
      />
    </div>
  )
}
