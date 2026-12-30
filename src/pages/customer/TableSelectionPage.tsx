import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Armchair, CheckCircle2, Users } from 'lucide-react'
import { mockTables } from '../../data'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { CustomerStepHeader } from '../../customer/CustomerStepHeader'
import { ROUTES } from '../../routes/routePaths'
import type { AsyncViewMode } from '../../types'
import { cn } from '../../utils/cn'
import { StatusBadge, ViewStateSwitch } from '../../components/common'
import { Button, Card, EmptyState, Skeleton } from '../../components/ui'

export function TableSelectionPage() {
  const navigate = useNavigate()
  const { selectedTableNumber, tableDetectedFromUrl, setSelectedTableNumber } =
    useCustomerSession()
  const [viewMode, setViewMode] = useState<AsyncViewMode>('data')

  return (
    <div className="space-y-4">
      <CustomerStepHeader
        title="Table Selection"
        subtitle="Confirm your dining table or arrive via external table URL."
        backTo={ROUTES.CUSTOMER.LANGUAGE}
      />

      {tableDetectedFromUrl && selectedTableNumber && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Table <strong>{selectedTableNumber}</strong> pre-filled from external QR link.
          </span>
        </div>
      )}

      <div className="flex justify-end">
        <ViewStateSwitch mode={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'loading' && (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      )}

      {viewMode === 'empty' && (
        <EmptyState
          icon={<Armchair className="h-6 w-6" />}
          title="No tables available"
          description="Dining table availability is not loaded yet."
        />
      )}

      {viewMode === 'data' && (
        <div className="grid grid-cols-2 gap-3">
          {mockTables.map((table) => {
            const isSelected = selectedTableNumber === table.tableNumber
            return (
              <button
                key={table.id}
                type="button"
                onClick={() => setSelectedTableNumber(table.tableNumber)}
                className="text-left cursor-pointer"
              >
                <Card
                  className={cn(
                    'h-full p-3.5 transition-all',
                    isSelected
                      ? 'border-amber-500 bg-amber-50/60 ring-1 ring-amber-400'
                      : 'hover:bg-slate-50',
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-base font-bold text-slate-900">
                      {table.tableNumber}
                    </span>
                    <StatusBadge domain="table" value={table.status} />
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-slate-700">
                    {table.label}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{table.zone}</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {table.capacity}
                    </span>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      )}

      <Button
        variant="secondary"
        size="lg"
        fullWidth
        onClick={() => navigate(ROUTES.CUSTOMER.MENU)}
      >
        Browse Food Menu ({selectedTableNumber ?? 'Guest'})
      </Button>
    </div>
  )
}
