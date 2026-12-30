import { cn } from '../../utils/cn'

export interface TabOption {
  id: string
  label: string
  count?: number
}

export interface TabsProps {
  items: TabOption[]
  activeId: string
  onChange: (id: string) => void
  className?: string
}

export function Tabs({ items, activeId, onChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface-soft p-1',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer',
              isActive
                ? 'bg-brand-primary text-white shadow-2xs'
                : 'text-brand-muted hover:text-brand-ink',
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[11px] tabular-nums',
                  isActive
                    ? 'bg-brand-secondary text-brand-ink font-semibold'
                    : 'bg-white text-brand-muted border border-brand-border/70',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
