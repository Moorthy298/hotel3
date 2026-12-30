import { useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { restaurantConfig } from '../../config/restaurantConfig'
import { ScheduleWindowCard } from '../../admin/ScheduleWindowCard'
import type { AsyncViewMode, MenuScheduleWindow } from '../../types'
import { formatScheduleWindow } from '../../utils/schedule'
import { ActiveSchedulePill, ViewStateSwitch } from '../../components/common'
import {
  Button,
  CardGridSkeleton,
  EmptyState,
  FormField,
  Input,
  Modal,
  PageHeader,
} from '../../components/ui'

export function MenuSchedulingPage() {
  const [viewMode, setViewMode] = useState<AsyncViewMode>('data')
  const [selectedSchedule, setSelectedSchedule] = useState<MenuScheduleWindow | null>(null)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Scheduling"
        description="Meal service windows driven from centralized restaurantConfig settings."
        badge={<ActiveSchedulePill />}
        actions={<ViewStateSwitch mode={viewMode} onChange={setViewMode} />}
      />

      {viewMode === 'loading' && <CardGridSkeleton count={4} />}

      {viewMode === 'empty' && (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No service schedules defined"
          description="Define breakfast, lunch, or dinner windows in centralized settings to control active menus."
        />
      )}

      {viewMode === 'data' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {restaurantConfig.menuSchedules.map((schedule) => (
            <ScheduleWindowCard
              key={schedule.id}
              schedule={schedule}
              onConfigure={(item) => setSelectedSchedule(item)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedSchedule)}
        onClose={() => setSelectedSchedule(null)}
        title={`Configure ${selectedSchedule?.name ?? 'Schedule'} (Placeholder)`}
        description="Schedule editing will update centralized Supabase configuration in Milestone 2."
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedSchedule(null)}>
              Close
            </Button>
            <Button variant="primary" disabled>
              Save Window (Milestone 2)
            </Button>
          </>
        }
      >
        {selectedSchedule && (
          <div className="space-y-4">
            <FormField label="Service Window Name" htmlFor="sched-name">
              <Input id="sched-name" defaultValue={selectedSchedule.name} />
            </FormField>
            <FormField label="Current Timing" htmlFor="sched-time">
              <Input
                id="sched-time"
                readOnly
                value={formatScheduleWindow(selectedSchedule)}
              />
            </FormField>
          </div>
        )}
      </Modal>
    </div>
  )
}
