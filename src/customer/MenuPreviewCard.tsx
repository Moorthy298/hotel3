import { Clock, Plus } from 'lucide-react'
import type { MenuItem } from '../types'
import { formatCurrency } from '../utils/format'
import { Badge, Button, Card } from '../components/ui'

export interface MenuPreviewCardProps {
  item: MenuItem
  onAdd?: (item: MenuItem) => void
}

export function MenuPreviewCard({ item, onAdd }: MenuPreviewCardProps) {
  const effectivePrice = item.scheduledPrice ?? item.price

  return (
    <Card className="p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
            {!item.isAvailable && <Badge variant="danger">Sold Out</Badge>}
            {item.dietaryTags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="neutral" className="text-[10px] uppercase">
                {tag}
              </Badge>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-slate-500 line-clamp-2">{item.description}</p>
          <div className="flex items-center gap-3 pt-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {item.prepTimeMinutes} min
            </span>
            <span className="font-mono text-[11px] text-slate-400">{item.sku}</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end justify-between gap-3">
          <div className="text-right">
            <p className="font-display text-sm font-bold text-slate-900 tabular-nums">
              {formatCurrency(effectivePrice)}
            </p>
            {item.scheduledPrice && (
              <p className="text-[11px] text-slate-400 line-through tabular-nums">
                {formatCurrency(item.price)}
              </p>
            )}
          </div>
          <Button
            size="sm"
            variant={item.isAvailable ? 'secondary' : 'outline'}
            disabled={!item.isAvailable}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => onAdd?.(item)}
          >
            Add
          </Button>
        </div>
      </div>
    </Card>
  )
}
