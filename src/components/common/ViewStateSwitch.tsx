import type { AsyncViewMode } from '../../types'
import { cn } from '../../utils/cn'

export interface ViewStateSwitchProps {
  mode: AsyncViewMode
  onChange: (mode: AsyncViewMode) => void
  className?: string
}

const MODES: Array<{ id: AsyncViewMode; label: string }> = [
  { id: 'data', label: 'Mock Data' },
  { id: 'loading', label: 'Loading State' },
  { id: 'empty', label: 'Empty State' },
]

/**
 * Milestone 1 QA helper allowing instant verification of loading and empty UI states.
 */
export function ViewStateSwitch({ mode, onChange, className }: ViewStateSwitchProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs',
        className,
      )}
      aria-label="Preview UI state"
    >
      {MODES.map((item) => {
        const active = item.id === mode
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
              active
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
