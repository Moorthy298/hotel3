import { Flame } from 'lucide-react'
import { KitchenTicketCard } from '../kitchen/KitchenTicketCard'
import type { AsyncViewMode, Order } from '../types'
import { CardGridSkeleton, EmptyState } from '../components/ui'

export interface KitchenOverviewDashboardProps {
  orders: Order[]
  viewMode: AsyncViewMode
  emptyTitle: string
  emptyDescription: string
  actionLabel?: string
  actionVariant?: 'primary' | 'secondary' | 'success' | 'outline'
  onTicketAction?: (order: Order) => void
}

export function KitchenOverviewDashboard({
  orders,
  viewMode,
  emptyTitle,
  emptyDescription,
  actionLabel,
  actionVariant,
  onTicketAction,
}: KitchenOverviewDashboardProps) {
  if (viewMode === 'loading') {
    return <CardGridSkeleton count={3} />
  }

  if (viewMode === 'empty' || orders.length === 0) {
    return (
      <EmptyState
        icon={<Flame className="h-6 w-6" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => (
        <KitchenTicketCard
          key={order.id}
          order={order}
          actionLabel={actionLabel}
          actionVariant={actionVariant}
          onAction={onTicketAction}
        />
      ))}
    </div>
  )
}
