import { restaurantConfig } from '../../config/restaurantConfig'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { cn } from '../../utils/cn'

export interface RestaurantBrandProps {
  compact?: boolean
  dark?: boolean
  subtitle?: string
  className?: string
}

export function RestaurantBrand({
  compact = false,
  dark = false,
  subtitle,
  className,
}: RestaurantBrandProps) {
  const { settings } = useRestaurantStore()
  const displayName = settings.name || restaurantConfig.name

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img
        src={settings.logoUrl}
        alt={displayName}
        className={cn(
          'shrink-0 rounded-xl border border-slate-200/20 object-cover shadow-2xs',
          compact ? 'h-8 w-8' : 'h-10 w-10',
        )}
      />
      <div className="min-w-0">
        <p
          className={cn(
            'truncate font-display font-bold tracking-tight',
            compact ? 'text-sm' : 'text-base',
            dark ? 'text-white' : 'text-slate-900',
          )}
        >
          {displayName}
        </p>
        <p
          className={cn(
            'truncate text-xs',
            dark ? 'text-slate-400' : 'text-slate-500',
          )}
        >
          {subtitle ?? restaurantConfig.branchCode}
        </p>
      </div>
    </div>
  )
}
