import { useRef } from 'react'
import { AlertTriangle, BellRing, CheckCircle2, ChefHat, Clock, Flame } from 'lucide-react'
import { foodFallbackUrl } from '../assets'
import { DietaryIndicator } from '../customer/DietaryIndicator'
import type { CustomerOrderRecord, CustomerOrderStatus } from '../types'
import { cn } from '../utils/cn'
import {
  classifyItemForKitchen,
  getElapsedWaitingMinutes,
  getKitchenPriority,
  type KitchenCategoryFilter,
} from '../utils/kitchenHelpers'
import { getNextKitchenStatus } from '../utils/orderStore'
import type { AdminCategoryRecord, AdminFoodRecord } from '../utils/restaurantStore'
import { Badge, Button, Card, CardContent, CardFooter, CardHeader } from '../components/ui'

export interface KdsOrderCardProps {
  order: CustomerOrderRecord
  categoryFilter: KitchenCategoryFilter
  foodsById: Map<string, AdminFoodRecord>
  categoriesById: Map<string, AdminCategoryRecord>
  nowMs: number
  delayedThreshold: number
  isNewHighlight?: boolean
  onAdvanceStatus: (orderId: string, nextStatus: CustomerOrderStatus) => void
}

const ACTION_CONFIG: Partial<
  Record<
    CustomerOrderStatus,
    { label: string; variant: 'primary' | 'secondary' | 'success' }
  >
> = {
  Pending: { label: 'Accept Order', variant: 'secondary' },
  Accepted: { label: 'Start Preparing', variant: 'primary' },
  Preparing: { label: 'Mark as Ready', variant: 'success' },
  Ready: { label: 'Mark as Served', variant: 'primary' },
}

export function KdsOrderCard({
  order,
  categoryFilter,
  foodsById,
  categoriesById,
  nowMs,
  delayedThreshold,
  isNewHighlight = false,
  onAdvanceStatus,
}: KdsOrderCardProps) {
  const lastSubmittedStatusRef = useRef<CustomerOrderStatus | null>(null)
  const elapsedMinutes = getElapsedWaitingMinutes(order.createdAt, nowMs)
  const priority = getKitchenPriority(order.orderStatus, elapsedMinutes, delayedThreshold)
  const nextStatus = getNextKitchenStatus(order.orderStatus)
  const actionMeta = ACTION_CONFIG[order.orderStatus]

  const visibleItems =
    categoryFilter === 'All'
      ? order.items
      : order.items.filter(
          (item) =>
            classifyItemForKitchen(item, foodsById, categoriesById) === categoryFilter,
        )

  if (visibleItems.length === 0) return null

  const handleAction = () => {
    if (!nextStatus || lastSubmittedStatusRef.current === order.orderStatus) return
    lastSubmittedStatusRef.current = order.orderStatus
    onAdvanceStatus(order.orderId, nextStatus)
  }

  return (
    <Card
      className={cn(
        'flex flex-col justify-between overflow-hidden border-2 transition-all',
        order.orderStatus === 'Pending' && 'border-amber-400 shadow-md',
        isNewHighlight && 'ring-2 ring-amber-400/70',
        priority === 'Delayed' && 'border-rose-500 ring-2 ring-rose-300/60',
        order.orderStatus === 'Ready' && 'border-emerald-400',
      )}
    >
      <CardHeader
        className={cn(
          'py-3.5',
          order.orderStatus === 'Pending'
            ? 'bg-brand-secondary-soft'
            : priority === 'Delayed'
              ? 'bg-rose-50'
              : 'bg-brand-primary text-white',
        )}
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'rounded-xl px-3 py-1.5 font-display text-base font-extrabold tracking-tight',
              order.orderStatus === 'Pending' || priority === 'Delayed'
                ? 'bg-brand-primary text-white'
                : 'bg-brand-secondary text-brand-ink',
            )}
          >
            {order.tableNumber}
          </span>
          <div>
            <p
              className={cn(
                'font-mono text-sm font-bold',
                order.orderStatus === 'Pending' || priority === 'Delayed'
                  ? 'text-slate-900'
                  : 'text-white',
              )}
            >
              {order.orderId}
            </p>
            <p
              className={cn(
                'text-xs',
                order.orderStatus === 'Pending' || priority === 'Delayed'
                  ? 'text-slate-600'
                  : 'text-slate-300',
              )}
            >
              {order.orderDate} · {order.orderTime} ·{' '}
              <span className="capitalize font-semibold">{order.mealType}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {order.orderStatus === 'Pending' && (
            <Badge variant="warning" className="gap-1 font-bold">
              <BellRing className="h-3 w-3" />
              New
            </Badge>
          )}
          <Badge
            variant={
              order.orderStatus === 'Served' || order.orderStatus === 'Completed'
                ? 'success'
                : order.orderStatus === 'Ready'
                  ? 'success'
                  : order.orderStatus === 'Preparing'
                    ? 'primary'
                    : order.orderStatus === 'Accepted'
                      ? 'info'
                      : 'warning'
            }
            dot
          >
            {order.orderStatus}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3.5 p-4">
        {/* Waiting Time & Priority Strip */}
        <div className="flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Clock className="h-4 w-4 text-slate-500" />
            Waiting: <span className="tabular-nums">{elapsedMinutes} min</span>
          </span>
          <Badge
            variant={
              priority === 'Delayed'
                ? 'danger'
                : priority === 'Newly received'
                  ? 'warning'
                  : priority === 'Preparing'
                    ? 'info'
                    : 'neutral'
            }
          >
            {priority}
          </Badge>
        </div>

        {/* Food Items */}
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {visibleItems.map((item) => {
            const meta = foodsById.get(item.menuItemId)
            return (
              <li
                key={item.menuItemId}
                className="flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={meta?.image || foodFallbackUrl}
                    alt={item.nameEn}
                    onError={(e) => {
                      e.currentTarget.src = foodFallbackUrl
                    }}
                    className="h-9 w-9 shrink-0 rounded-lg object-cover bg-slate-100"
                  />
                  <DietaryIndicator type={meta?.dietaryType ?? 'veg'} />
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-slate-900">
                      {item.nameEn}
                    </p>
                    <p className="truncate text-xs text-slate-500">{item.nameTa}</p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg bg-brand-primary px-2.5 py-1 font-display text-sm font-extrabold text-white tabular-nums">
                  × {item.quantity}
                </span>
              </li>
            )
          })}
        </ul>

        {order.specialInstructions && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{order.specialInstructions}</span>
          </div>
        )}
      </CardContent>

      {actionMeta && nextStatus && (
        <CardFooter className="p-3.5">
          <Button
            variant={actionMeta.variant}
            size="lg"
            fullWidth
            leftIcon={
              order.orderStatus === 'Pending' ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : order.orderStatus === 'Accepted' ? (
                <Flame className="h-4 w-4" />
              ) : (
                <ChefHat className="h-4 w-4" />
              )
            }
            onClick={handleAction}
            className="font-bold text-sm"
          >
            {actionMeta.label}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}


