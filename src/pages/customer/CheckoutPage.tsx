import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Armchair, ArrowLeft, CheckCircle2, Info, UtensilsCrossed } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import type { MealType } from '../../types'
import { calculateItemSubtotal } from '../../utils/cart'
import { formatCurrency } from '../../utils/format'
import { Badge, Button, Card, CardContent } from '../../components/ui'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { settings, enabledMeals } = useRestaurantStore()
  const {
    selectedLanguageCode,
    selectedTableNumber,
    selectedMealType,
    cartItems,
    cartSummary,
    placeCustomerOrder,
  } = useCustomerSession()

  const [isPlacing, setIsPlacing] = useState(false)
  const [submissionToken] = useState(
    () => `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  )
  const submitLockRef = useRef(false)

  if (!selectedLanguageCode || !selectedTableNumber) {
    return <Navigate to={ROUTES.CUSTOMER.ROOT} replace />
  }

  if (cartItems.length === 0 && !isPlacing) {
    return <Navigate to={ROUTES.CUSTOMER.CART} replace />
  }

  const activeMeal: MealType =
    selectedMealType && enabledMeals[selectedMealType]
      ? selectedMealType
      : enabledMeals.breakfast
        ? 'breakfast'
        : enabledMeals.lunch
          ? 'lunch'
          : 'dinner'

  const isTamil = selectedLanguageCode === 'ta'
  const t = getCustomerTranslations(selectedLanguageCode)
  const mealName =
    activeMeal === 'breakfast'
      ? t.breakfastLabel
      : activeMeal === 'lunch'
        ? t.lunchLabel
        : t.dinnerLabel
  const gstPercentLabel = `${(cartSummary.gstRate * 100).toFixed(0)}%`

  const handlePlaceOrder = () => {
    if (submitLockRef.current || isPlacing || cartItems.length === 0) return
    submitLockRef.current = true
    setIsPlacing(true)

    const created = placeCustomerOrder(activeMeal, submissionToken)

    if (created) {
      navigate(ROUTES.CUSTOMER.ORDER_CONFIRMATION, { replace: true })
    } else {
      submitLockRef.current = false
      setIsPlacing(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to={ROUTES.CUSTOMER.CART}>
          <Button variant="outline" size="sm" aria-label={t.backToCartButton} className="h-8 w-8 px-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-xl font-bold text-brand-ink">{t.checkoutTitle}</h1>
          <p className="text-xs text-brand-muted">{t.checkoutSubtitle}</p>
        </div>
      </div>

      <Card className="border-brand-primary bg-brand-primary text-white">
        <CardContent className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-white">
              {settings.name}
            </span>
            <Badge variant="primary" className="bg-brand-secondary text-brand-ink border-brand-primary/40">
              {mealName}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-xs text-white">
            <span className="inline-flex items-center gap-1.5">
              <Armchair className="h-3.5 w-3.5 text-brand-secondary" />
              {t.selectedTableLabel}: <strong className="text-white">{selectedTableNumber}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UtensilsCrossed className="h-3.5 w-3.5 text-brand-secondary" />
              {cartSummary.totalItems} {t.itemsCountLabel}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y divide-brand-border p-4">
          {cartItems.map((item) => {
            const displayName = isTamil && item.nameTa ? item.nameTa : item.name
            const itemSubtotal = calculateItemSubtotal(item.unitPrice, item.quantity)

            return (
              <div
                key={item.menuItemId}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-brand-ink">
                    {item.quantity} × {displayName}
                  </p>
                  <p className="text-xs text-brand-muted tabular-nums">
                    {formatCurrency(item.unitPrice)} {t.unitPriceLabel}
                  </p>
                </div>
                <span className="font-display font-bold text-brand-ink tabular-nums shrink-0">
                  {formatCurrency(itemSubtotal)}
                </span>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4 text-sm">
          <div className="flex justify-between text-brand-muted">
            <span>{t.cartSubtotalLabel}</span>
            <span className="tabular-nums">{formatCurrency(cartSummary.cartSubtotal)}</span>
          </div>
          <div className="flex justify-between text-brand-muted">
            <span>
              {t.gstLabel} ({gstPercentLabel})
            </span>
            <span className="tabular-nums">{formatCurrency(cartSummary.taxAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-brand-border pt-2.5 font-display text-base font-bold text-brand-ink">
            <span>{t.grandTotalLabel}</span>
            <span className="tabular-nums">{formatCurrency(cartSummary.grandTotal)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/40 bg-brand-surface-soft p-3.5 text-xs leading-relaxed text-brand-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
        <span>{t.checkoutConfirmationNotice}</span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Link to={ROUTES.CUSTOMER.CART}>
          <Button variant="outline" size="lg" fullWidth disabled={isPlacing}>
            {t.backToCartButton}
          </Button>
        </Link>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          isLoading={isPlacing}
          disabled={isPlacing}
          leftIcon={<CheckCircle2 className="h-4 w-4" />}
          onClick={handlePlaceOrder}
        >
          {isPlacing ? t.placingOrderLabel : t.placeOrderButton}
        </Button>
      </div>
    </div>
  )
}


