import { useMemo } from 'react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { KitchenQueueView } from '../../kitchen/KitchenQueueView'
import { Badge, PageHeader } from '../../components/ui'

export function PreparingOrdersPage() {
  const orders = useStoredOrders()
  const preparingOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Preparing'),
    [orders],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Preparing Orders"
        description="Active dishes currently being prepared across kitchen stations."
        badge={<Badge variant="primary">{preparingOrders.length} Preparing</Badge>}
      />

      <KitchenQueueView
        orders={preparingOrders}
        emptyTitle="No tickets currently preparing"
        emptyDescription="Accept and start preparing orders from New or Pending queues."
      />
    </div>
  )
}
