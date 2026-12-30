import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, MoonStar } from 'lucide-react'
import type { MealScheduleEntry } from '../data/mealSchedules'
import { ROUTES } from '../routes/routePaths'
import type { CustomerWelcomeTranslations } from './translations'
import { Badge, Button, Card, CardContent } from '../components/ui'

export interface RestaurantClosedStateProps {
  currentSchedule: MealScheduleEntry
  nextOpenSchedule: MealScheduleEntry | null
  formattedIstTime: string
  languageCode: string
  t: CustomerWelcomeTranslations
}

export function RestaurantClosedState({
  currentSchedule,
  nextOpenSchedule,
  formattedIstTime,
  languageCode,
  t,
}: RestaurantClosedStateProps) {
  const isTamil = languageCode === 'ta'
  const closedTiming = isTamil ? currentSchedule.timingLabelTa : currentSchedule.timingLabelEn
  const nextName = nextOpenSchedule
    ? isTamil
      ? nextOpenSchedule.nameTa
      : nextOpenSchedule.nameEn
    : null
  const nextTiming = nextOpenSchedule
    ? isTamil
      ? nextOpenSchedule.timingLabelTa
      : nextOpenSchedule.timingLabelEn
    : null

  return (
    <div className="space-y-4 py-4">
      <Card className="border-brand-primary bg-brand-primary text-white">
        <CardContent className="flex flex-col items-center space-y-4 p-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-amber-300">
            <MoonStar className="h-7 w-7" />
          </div>

          <Badge variant="warning" className="border-amber-400/50 bg-amber-400/15 text-amber-200">
            {closedTiming}
          </Badge>

          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-white">{t.closedTitle}</h2>
            <p className="text-xs leading-relaxed text-slate-300">{t.closedDescription}</p>
          </div>

          <div className="w-full space-y-2 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                {t.currentTimeLabel}
              </span>
              <span className="font-mono font-semibold text-white">{formattedIstTime}</span>
            </div>
            {nextName && nextTiming && (
              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-slate-300">
                <span>{t.nextMealLabel}</span>
                <span className="font-semibold text-amber-300">
                  {nextName} ({nextTiming})
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Link to={ROUTES.CUSTOMER.ROOT} className="block">
        <Button
          variant="outline"
          size="lg"
          fullWidth
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          {t.backToWelcomeButton}
        </Button>
      </Link>
    </div>
  )
}


