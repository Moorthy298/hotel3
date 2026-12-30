import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Armchair,
  ArrowRight,
  Check,
  CheckCircle2,
  Globe,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'
import { restaurantConfig } from '../../config/restaurantConfig'
import { supportedLanguages } from '../../data'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import { cn } from '../../utils/cn'
import { Badge, Button, Card, CardContent } from '../../components/ui'

export function WelcomePage() {
  const navigate = useNavigate()
  const {
    selectedLanguageCode,
    setSelectedLanguageCode,
    selectedTableNumber,
    tableDetectedFromUrl,
    setSelectedTableNumber,
  } = useCustomerSession()

  const [validationError, setValidationError] = useState<string | null>(null)
  const t = getCustomerTranslations(selectedLanguageCode)

  const tableButtons = useMemo(
    () =>
      Array.from({ length: restaurantConfig.tablesConfig.totalTables }, (_, index) => {
        const padded = String(index + 1).padStart(2, '0')
        return {
          id: `table-${padded}`,
          numberLabel: padded,
          fullName: `Table ${padded}`,
        }
      }),
    [],
  )

  const handleLanguageSelect = (code: string) => {
    setSelectedLanguageCode(code)
    if (validationError) setValidationError(null)
  }

  const handleTableSelect = (tableFullName: string) => {
    setSelectedTableNumber(tableFullName)
    if (validationError) setValidationError(null)
  }

  const handleContinue = () => {
    if (!selectedLanguageCode) {
      setValidationError(t.validationLanguageRequired)
      return
    }
    if (!selectedTableNumber) {
      setValidationError(t.validationTableRequired)
      return
    }

    setSelectedLanguageCode(selectedLanguageCode)
    setSelectedTableNumber(selectedTableNumber)
    navigate(ROUTES.CUSTOMER.MENU)
  }

  return (
    <div className="space-y-6">
      {/* 1. Welcome Hero Section */}
      <Card className="overflow-hidden border-brand-primary bg-brand-primary text-white shadow-md">
        <CardContent className="relative space-y-3.5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <Badge
              variant="primary"
              className="border-brand-secondary bg-brand-secondary text-brand-ink font-semibold"
            >
              <Sparkles className="h-3 w-3" />
              <span>{restaurantConfig.name}</span>
            </Badge>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-secondary">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {t.welcomeHeading}
            </h1>
            <p className="font-display text-base font-semibold text-brand-secondary sm:text-lg">
              {t.welcomeSubheading}
            </p>
            <p className="pt-0.5 text-sm leading-relaxed text-white/90">
              {t.welcomeDescription}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2. Language Selection Section */}
      <section aria-labelledby="language-section-title" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="language-section-title"
            className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-brand-ink"
          >
            <Globe className="h-4 w-4 text-brand-primary" />
            <span>{t.selectLanguageTitle}</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.selectLanguageTitle}>
          {supportedLanguages.map((lang) => {
            const isSelected = lang.code === selectedLanguageCode
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleLanguageSelect(lang.code)}
                className={cn(
                  'group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                  isSelected
                    ? 'border-brand-primary bg-brand-surface-soft ring-2 ring-brand-accent shadow-xs'
                    : 'border-brand-border bg-white hover:border-brand-accent hover:bg-brand-surface-soft/70',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition-colors',
                      isSelected
                        ? 'bg-brand-primary text-white'
                        : 'bg-brand-surface-soft text-brand-primary group-hover:bg-brand-border/60',
                    )}
                  >
                    {lang.flagBadge}
                  </span>

                  {isSelected ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-secondary text-brand-ink shadow-2xs">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  ) : (
                    lang.isDefault && (
                      <Badge variant="neutral" className="text-[10px]">
                        {t.languageDefaultTag}
                      </Badge>
                    )
                  )}
                </div>

                <div className="mt-3">
                  <p className="font-display text-sm font-bold text-brand-ink">
                    {lang.code === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    {isSelected ? t.selectedIndicator : lang.name}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Table Number Selection Section */}
      <section aria-labelledby="table-section-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="table-section-title"
            className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-brand-ink"
          >
            <Armchair className="h-4 w-4 text-brand-primary" />
            <span>{t.selectTableTitle}</span>
          </h2>

          <Badge variant={selectedTableNumber ? 'primary' : 'neutral'} dot>
            {selectedTableNumber
              ? `${t.selectedTableLabel}: ${selectedTableNumber}`
              : t.noTableSelectedLabel}
          </Badge>
        </div>

        {tableDetectedFromUrl && selectedTableNumber && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              {t.tableAutoDetectedNotice} <strong>({selectedTableNumber})</strong>
            </span>
          </div>
        )}

        <div
          className="grid grid-cols-5 gap-2"
          role="radiogroup"
          aria-label={t.selectTableTitle}
        >
          {tableButtons.map((table) => {
            const isSelected = selectedTableNumber === table.fullName
            return (
              <button
                key={table.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={table.fullName}
                onClick={() => handleTableSelect(table.fullName)}
                className={cn(
                  'flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 text-center transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                  isSelected
                    ? 'border-brand-primary bg-brand-primary text-white ring-2 ring-brand-accent shadow-xs'
                    : 'border-brand-border bg-white text-brand-ink hover:border-brand-primary hover:bg-brand-surface-soft',
                )}
              >
                <span
                  className={cn(
                    'text-[10px] font-medium leading-none',
                    isSelected ? 'text-brand-secondary' : 'text-brand-muted',
                  )}
                >
                  {t.tableWord}
                </span>
                <span className="mt-1 font-display text-sm font-bold leading-none tabular-nums">
                  {table.numberLabel}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Validation Alert */}
      {validationError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* 4. Prominent Continue Button */}
      <div className="pt-1">
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          rightIcon={<ArrowRight className="h-4 w-4" />}
          onClick={handleContinue}
          className="h-12 text-base font-bold shadow-sm"
        >
          {t.continueButton}
        </Button>
      </div>
    </div>
  )
}

