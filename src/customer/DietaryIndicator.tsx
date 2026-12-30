import type { DietaryType } from '../types'
import { cn } from '../utils/cn'

export interface DietaryIndicatorProps {
  type: DietaryType
  label?: string
  showLabel?: boolean
}

export function DietaryIndicator({
  type,
  label,
  showLabel = false,
}: DietaryIndicatorProps) {
  const isVeg = type === 'veg'

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        className={cn(
          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] bg-white',
          isVeg ? 'border-emerald-600' : 'border-rose-600',
        )}
      >
        <span
          className={cn(
            'h-2 w-2 rounded-full',
            isVeg ? 'bg-emerald-600' : 'bg-rose-600',
          )}
        />
      </span>
      {showLabel && label && (
        <span
          className={cn(
            'text-[11px] font-semibold',
            isVeg ? 'text-emerald-700' : 'text-rose-700',
          )}
        >
          {label}
        </span>
      )}
    </span>
  )
}
