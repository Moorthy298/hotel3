import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { foodFallbackUrl } from '../../assets'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { DietaryIndicator } from '../../customer/DietaryIndicator'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import { calculateItemSubtotal } from '../../utils/cart'
import { formatCurrency } from '../../utils/format'
import { Badge, Button, Card, CardContent, EmptyState } from '../../components/ui'

export function CartPage() {
  const navigate = useNavigate()
  const { settings } = useRestaurantStore()
  const {
    selectedLanguageCode,
    selectedTableNumber,
    cartItems,
    updateDraftQuantity,
    removeDraftItem,
    clearDraftCart,
    cartSummary,
  } = useCustomerSession()

  if (!selectedLanguageCode || !selectedTableNumber) {
    return <Navigate to={ROUTES.CUSTOMER.ROOT} replace />
  }

  const isTamil = selectedLanguageCode === 'ta'
  const t = getCustomerTranslations(selectedLanguageCode)
  const gstPercentLabel = `${(cartSummary.gstRate * 100).toFixed(0)}%`

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to={ROUTES.CUSTOMER.MENU}>
            <Button variant="outline" size="sm" aria-label="Back to menu" className="h-8 w-8 px-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-xl font-bold text-brand-ink">{t.viewCartButton}</h1>
            <p className="text-xs text-brand-muted">
              {settings.name} · {selectedTableNumber}
            </p>
          </div>
        </div>

        {cartItems.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={clearDraftCart}
          >
            {t.clearCartButton}
          </Button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title={t.emptyCartTitle}
          description={t.emptyCartDescription}
          action={
            <Link to={ROUTES.CUSTOMER.MENU}>
              <Button variant="secondary" size="sm">
                {t.browseMenuButton}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            {cartItems.map((item) => {
              const displayName = isTamil && item.nameTa ? item.nameTa : item.name
              const itemSubtotal = calculateItemSubtotal(item.unitPrice, item.quantity)

              return (
                <Card key={item.menuItemId} className="p-3.5">
                  <div className="flex gap-3">
                    <img
                      src={item.image || foodFallbackUrl}
                      alt={displayName}
                      onError={(e) => {
                        e.currentTarget.src = foodFallbackUrl
                      }}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover bg-slate-100"
                    />

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {item.dietaryType && <DietaryIndicator type={item.dietaryType} />}
                            <h2 className="truncate font-display text-sm font-bold text-brand-ink">
                              {displayName}
                            </h2>
                          </div>
                          <p className="mt-0.5 text-xs text-brand-muted tabular-nums">
                            {t.unitPriceLabel}: {formatCurrency(item.unitPrice)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeDraftItem(item.menuItemId)}
                          aria-label={`${t.removeItemLabel} ${displayName}`}
                          title={t.removeItemLabel}
                          className="rounded-lg p-1 text-brand-muted hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateDraftQuantity(item.menuItemId, -1)}
                            aria-label={`Decrease ${displayName}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink hover:bg-brand-surface-soft cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            aria-label={`${displayName} quantity`}
                            className="w-6 text-center text-sm font-bold tabular-nums"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateDraftQuantity(item.menuItemId, 1)}
                            aria-label={`Increase ${displayName}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink hover:bg-brand-surface-soft cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-wider text-brand-muted">
                            {t.itemSubtotalLabel}
                          </p>
                          <p className="font-display text-sm font-bold text-brand-ink tabular-nums">
                            {formatCurrency(itemSubtotal)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          <Card>
            <CardContent className="space-y-2.5 p-4 text-sm">
              <div className="flex items-center justify-between text-brand-muted">
                <span>{t.totalItemsLabel}</span>
                <Badge variant="neutral" className="tabular-nums">
                  {cartSummary.totalItems}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-brand-muted">
                <span>{t.cartSubtotalLabel}</span>
                <span className="font-medium text-brand-ink tabular-nums">
                  {formatCurrency(cartSummary.cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-brand-muted">
                <span>
                  {t.gstLabel} ({gstPercentLabel})
                </span>
                <span className="font-medium text-brand-ink tabular-nums">
                  {formatCurrency(cartSummary.taxAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-brand-border pt-2.5 font-display text-base font-bold text-brand-ink">
                <span>{t.grandTotalLabel}</span>
                <span className="tabular-nums">{formatCurrency(cartSummary.grandTotal)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Button
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate(ROUTES.CUSTOMER.MENU)}
            >
              {t.continueShoppingButton}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate(ROUTES.CUSTOMER.CHECKOUT)}
            >
              {t.proceedToCheckoutButton}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

