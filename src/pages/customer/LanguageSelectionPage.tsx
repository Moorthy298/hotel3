import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Globe } from 'lucide-react'
import { supportedLanguages } from '../../data'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { CustomerStepHeader } from '../../customer/CustomerStepHeader'
import { ROUTES } from '../../routes/routePaths'
import type { AsyncViewMode } from '../../types'
import { cn } from '../../utils/cn'
import { ViewStateSwitch } from '../../components/common'
import { Badge, Button, Card, EmptyState, Skeleton } from '../../components/ui'

export function LanguageSelectionPage() {
  const navigate = useNavigate()
  const { selectedLanguageCode, setSelectedLanguageCode } = useCustomerSession()
  const [viewMode, setViewMode] = useState<AsyncViewMode>('data')

  return (
    <div className="space-y-4">
      <CustomerStepHeader
        title="Language Selection"
        subtitle="Choose your preferred menu and receipt language."
        backTo={ROUTES.CUSTOMER.WELCOME}
      />

      <div className="flex justify-end">
        <ViewStateSwitch mode={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'loading' && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      )}

      {viewMode === 'empty' && (
        <EmptyState
          icon={<Globe className="h-6 w-6" />}
          title="No languages configured"
          description="Supported dining languages will load from centralized restaurant settings."
        />
      )}

      {viewMode === 'data' && (
        <div className="space-y-2.5">
          {supportedLanguages.map((lang) => {
            const isSelected = lang.code === selectedLanguageCode
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setSelectedLanguageCode(lang.code)}
                className="w-full text-left cursor-pointer"
              >
                <Card
                  className={cn(
                    'flex items-center justify-between p-4 transition-all',
                    isSelected
                      ? 'border-amber-500 bg-amber-50/50 ring-1 ring-amber-400'
                      : 'hover:bg-slate-50',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">
                      {lang.flagBadge}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900">{lang.nativeName}</p>
                        {lang.isDefault && <Badge variant="neutral">Default</Badge>}
                      </div>
                      <p className="text-xs text-slate-500">
                        {lang.name} · {lang.regionLabel}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-slate-950">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </Card>
              </button>
            )
          })}
        </div>
      )}

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={() => navigate(ROUTES.CUSTOMER.TABLES)}
      >
        Continue to Table Selection
      </Button>
    </div>
  )
}
