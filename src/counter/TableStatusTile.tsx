import { Armchair, Clock, Users } from 'lucide-react'
import type { DiningTable } from '../types'
import { formatCurrency, formatMinutesLabel } from '../utils/format'
import { cn } from '../utils/cn'
import { StatusBadge } from '../components/common'
import { Button, Card } from '../components/ui'

export interface TableStatusTileProps {
  table: DiningTable
  onSelect?: (table: DiningTable) => void
  actionLabel?: string
}

export function TableStatusTile({ table, onSelect, actionLabel }: TableStatusTileProps) {
  const isAttention = table.status === 'billing'

  return (
    <Card
      className={cn(
        'p-4 transition-all hover:shadow-sm',
        isAttention && 'border-amber-300 ring-1 ring-amber-200/70',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-sm font-bold text-white">
            {table.tableNumber}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{table.label}</p>
            <p className="text-xs text-slate-500">{table.zone}</p>
          </div>
        </div>
        <StatusBadge domain="table" value={table.status} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-slate-400" />
          <span>
            {table.guestCount ?? 0} / {table.capacity} seats
          </span>
        </div>
        <div className="flex items-center justify-end gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>{table.seatedMinutes ? formatMinutesLabel(table.seatedMinutes) : 'Idle'}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between pt-1">
        <div className="text-xs">
          {table.activeOrderCode ? (
            <span className="font-mono font-medium text-slate-700">{table.activeOrderCode}</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Armchair className="h-3.5 w-3.5" /> Ready for seating
            </span>
          )}
        </div>
        {typeof table.currentBillAmount === 'number' && (
          <span className="font-display text-sm font-bold text-slate-900 tabular-nums">
            {formatCurrency(table.currentBillAmount)}
          </span>
        )}
      </div>

      {onSelect && (
        <Button
          variant={isAttention ? 'secondary' : 'outline'}
          size="sm"
          fullWidth
          className="mt-3"
          onClick={() => onSelect(table)}
        >
          {actionLabel ?? 'Inspect Table'}
        </Button>
      )}
    </Card>
  )
}

