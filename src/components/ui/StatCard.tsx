import type { ReactNode } from 'react'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Card } from './Card'

export interface StatCardProps {
  label: string
  value: string
  changeLabel?: string
  trend?: 'up' | 'down' | 'neutral'
  icon?: ReactNode
  iconBgClass?: string
}

export function StatCard({
  label,
  value,
  changeLabel,
  trend = 'neutral',
  icon,
  iconBgClass = 'bg-brand-primary-soft text-brand-primary',
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-muted">{label}</p>
          <p className="font-display text-2xl font-bold tracking-tight text-brand-ink tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-border',
              iconBgClass,
            )}
          >
            {icon}
          </div>
        )}
      </div>
      {changeLabel && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          {trend === 'up' && <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />}
          {trend === 'down' && <TrendingDown className="h-3.5 w-3.5 text-rose-700" />}
          {trend === 'neutral' && <Minus className="h-3.5 w-3.5 text-brand-muted" />}
          <span
            className={cn(
              'font-medium',
              trend === 'up' && 'text-emerald-700',
              trend === 'down' && 'text-rose-700',
              trend === 'neutral' && 'text-brand-muted',
            )}
          >
            {changeLabel}
          </span>
        </div>
      )}
    </Card>
  )
}
