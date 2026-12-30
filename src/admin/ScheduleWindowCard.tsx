import { CalendarClock, Clock } from 'lucide-react'
import type { MenuScheduleWindow } from '../types'
import { formatScheduleWindow, isScheduleActiveAt } from '../utils/schedule'
import { Badge, Button, Card, CardContent } from '../components/ui'

export interface ScheduleWindowCardProps {
  schedule: MenuScheduleWindow
  onConfigure?: (schedule: MenuScheduleWindow) => void
}

export function ScheduleWindowCard({ schedule, onConfigure }: ScheduleWindowCardProps) {
  const isLiveNow = isScheduleActiveAt(schedule)

  return (
    <Card className="flex flex-col justify-between">
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">{schedule.name}</h3>
              <p className="text-xs font-mono text-slate-500">{schedule.slug}</p>
            </div>
          </div>
          <Badge variant={isLiveNow ? 'success' : schedule.isActive ? 'info' : 'neutral'} dot>
            {isLiveNow ? 'Active Now' : schedule.isActive ? 'Scheduled' : 'Paused'}
          </Badge>
        </div>

        <p className="text-sm text-slate-600">{schedule.description}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatScheduleWindow(schedule)}
          </span>
          <span className="text-slate-500">{schedule.categoryCount ?? 0} categories linked</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {schedule.days.map((day) => (
            <span
              key={day}
              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium uppercase text-slate-600"
            >
              {day}
            </span>
          ))}
        </div>

        {onConfigure && (
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => onConfigure(schedule)}
          >
            Configure Window (Placeholder)
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

