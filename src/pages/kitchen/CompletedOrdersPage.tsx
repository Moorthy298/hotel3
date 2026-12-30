import { useMemo } from 'react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader } from '../../components/ui'

export function CompletedOrdersPage() {
  const orders = useStoredOrders()
  const servedOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderStatus === 'Served' || o.orderStatus === 'Completed',
      ),
    [orders],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Served Orders"
        description="Completed kitchen tickets delivered to dining tables."
        badge={<Badge variant="neutral">{servedOrders.length} Served</Badge>}
      />

      <KitchenQueueView
        orders={servedOrders}
        emptyTitle="No served orders yet"
        emptyDescription="Orders marked as Served will be archived here."
      />
    </div>
  )
}
