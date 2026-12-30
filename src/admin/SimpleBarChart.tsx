import { formatCurrency } from '../utils/format'

export interface BarChartDatum {
  label: string
  value: number
  subLabel?: string
  accentClass?: string
}

export function SimpleBarChart({
  data,
  isCurrency = true,
  emptyMessage = 'No data in selected range',
}: {
  data: BarChartDatum[]
  isCurrency?: boolean
  emptyMessage?: string
}) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-xs text-slate-400">{emptyMessage}</p>
  }

  const maxValue = Math.max(1, ...data.map((d) => d.value))

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.max(4, Math.round((item.value / maxValue) * 100))
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {isCurrency ? formatCurrency(item.value) : item.value}
                {item.subLabel && (
                  <span className="ml-1.5 font-normal text-slate-400">({item.subLabel})</span>
                )}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  item.accentClass ?? 'bg-brand-primary'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

