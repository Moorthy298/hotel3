import { AlertTriangle, CheckSquare, Clock, Square } from 'lucide-react'
import { restaurantConfig } from '../config/restaurantConfig'
import type { Order } from '../types'
import { cn } from '../utils/cn'
import { formatMinutesLabel } from '../utils/format'
import { StatusBadge } from '../components/common'
import { Button, Card, CardContent, CardFooter, CardHeader } from '../components/ui'

export interface KitchenTicketCardProps {
  order: Order
  actionLabel?: string
  actionVariant?: 'primary' | 'secondary' | 'success' | 'outline'
  onAction?: (order: Order) => void
}

export function KitchenTicketCard({
  order,
  actionLabel,
  actionVariant = 'primary',
  onAction,
}: KitchenTicketCardProps) {
  const isOverdue = order.elapsedMinutes >= restaurantConfig.timing.urgentOrderMinutes

  return (
    <Card
      className={cn(
        'flex flex-col justify-between overflow-hidden',
        order.priority === 'rush' && 'border-rose-300 ring-1 ring-rose-200',
      )}
    >
      <CardHeader className="bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-brand-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
            {order.tableNumber}
          </span>
          <div>
            <p className="font-mono text-sm font-bold text-slate-900">{order.orderNumber}</p>
            <p className="text-xs text-slate-500">Placed {order.placedAtLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <StatusBadge domain="priority" value={order.priority} />
          <StatusBadge domain="order" value={order.status} />
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span
            className={cn(
              'inline-flex items-center gap-1 font-medium',
              isOverdue ? 'text-rose-600' : 'text-slate-600',
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            Elapsed: {formatMinutesLabel(order.elapsedMinutes)}
          </span>
          <span className="text-slate-400">Target: {order.estimatedPrepMinutes} min</span>
        </div>

        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-100 bg-slate-50/50">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5 px-3 py-2 text-sm">
              {item.isPrepared ? (
                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'font-medium text-slate-900',
                    item.isPrepared && 'line-through text-slate-400',
                  )}
                >
                  {item.quantity}x {item.name}
                </p>
                {item.notes && (
                  <p className="text-xs font-medium text-amber-700">Note: {item.notes}</p>
                )}
              </div>
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 border border-slate-200">
                {item.station}
              </span>
            </li>
          ))}
        </ul>

        {order.specialInstructions && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{order.specialInstructions}</span>
          </div>
        )}
      </CardContent>

      {actionLabel && onAction && (
        <CardFooter>
          <Button
            variant={actionVariant}
            size="sm"
            fullWidth
            onClick={() => onAction(order)}
          >
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

