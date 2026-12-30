import { useEffect, useMemo, useState } from 'react'
import { ChefHat } from 'lucide-react'
import { useRestaurantStore } from '../hooks/useRestaurantStore'
import type { CustomerOrderRecord, CustomerOrderStatus } from '../types'
import {
  getKitchenSettings,
  KITCHEN_CATEGORY_FILTERS,
  sortKitchenOrders,
  type KitchenCategoryFilter,
  type KitchenSortOption,
} from '../utils/kitchenHelpers'
import { updateKitchenOrderStatus } from '../utils/orderStore'
import { KdsOrderCard } from './KdsOrderCard'
import { Button, EmptyState, Select } from '../components/ui'

export interface KitchenQueueViewProps {
  orders: CustomerOrderRecord[]
  emptyTitle: string
  emptyDescription: string
  highlightNew?: boolean
}

export function KitchenQueueView({
  orders,
  emptyTitle,
  emptyDescription,
  highlightNew = false,
}: KitchenQueueViewProps) {
  const { foods, categories } = useRestaurantStore()
  const [categoryFilter, setCategoryFilter] = useState<KitchenCategoryFilter>('All')
  const [sortBy, setSortBy] = useState<KitchenSortOption>('newest')
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const settings = getKitchenSettings()

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now())
    }, settings.autoRefreshSeconds * 1000)
    return () => window.clearInterval(interval)
  }, [settings.autoRefreshSeconds])

  const foodsById = useMemo(() => new Map(foods.map((f) => [f.id, f])), [foods])
  const categoriesById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  )

  const sortedOrders = useMemo(() => sortKitchenOrders(orders, sortBy), [orders, sortBy])

  const handleAdvanceStatus = (orderId: string, nextStatus: CustomerOrderStatus) => {
    updateKitchenOrderStatus(orderId, nextStatus)
  }

  return (
    <div className="space-y-5">
      {/* Category Filters & Sorting Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {KITCHEN_CATEGORY_FILTERS.map((cat) => (
            <Button
              key={cat}
              variant={categoryFilter === cat ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="w-full sm:w-52 shrink-0">
          <Select
            aria-label="Sort kitchen orders"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as KitchenSortOption)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="longest-waiting">Longest Waiting</option>
          </Select>
        </div>
      </div>

      {sortedOrders.length === 0 ? (
        <EmptyState
          icon={<ChefHat className="h-6 w-6" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedOrders.map((order) => (
            <KdsOrderCard
              key={order.orderId}
              order={order}
              categoryFilter={categoryFilter}
              foodsById={foodsById}
              categoriesById={categoriesById}
              nowMs={nowMs}
              delayedThreshold={settings.delayedThresholdMinutes}
              isNewHighlight={highlightNew && order.orderStatus === 'Pending'}
              onAdvanceStatus={handleAdvanceStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}
