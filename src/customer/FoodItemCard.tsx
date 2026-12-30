import { useState } from 'react'
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react'
import { foodFallbackUrl } from '../assets'
import type { FoodItem } from '../types'
import { calculateItemSubtotal } from '../utils/cart'
import { cn } from '../utils/cn'
import { formatCurrency } from '../utils/format'
import type { CustomerWelcomeTranslations } from './translations'
import { DietaryIndicator } from './DietaryIndicator'
import { Badge, Button, Card } from '../components/ui'

export interface FoodItemCardProps {
  item: FoodItem
  languageCode: string
  t: CustomerWelcomeTranslations
  cartQuantity: number
  onAddToCart: (item: FoodItem, quantity: number) => void
}

export function FoodItemCard({
  item,
  languageCode,
  t,
  cartQuantity,
  onAddToCart,
}: FoodItemCardProps) {
  const isTamil = languageCode === 'ta'
  const displayName = isTamil ? item.nameTa : item.nameEn
  const displayDesc = isTamil ? item.descriptionTa : item.descriptionEn
  const dietaryLabel = item.dietaryType === 'veg' ? t.vegLabel : t.nonVegLabel

  const [draftQty, setDraftQty] = useState<number>(1)
  const [imgSrc, setImgSrc] = useState<string>(item.image)

  const effectiveQty = Math.max(0, draftQty)
  const itemSubtotal = calculateItemSubtotal(item.price, effectiveQty)

  const handleDecrease = () => {
    setDraftQty((prev) => Math.max(0, prev - 1))
  }

  const handleIncrease = () => {
    setDraftQty((prev) => prev + 1)
  }

  const handleAddToCart = () => {
    if (!item.isAvailable) return
    const qtyToAdd = Math.max(1, effectiveQty)
    onAddToCart(item, qtyToAdd)
  }

  return (
    <Card
      className={cn(
        'overflow-hidden transition-all duration-150',
        !item.isAvailable ? 'bg-slate-50/90 opacity-85' : 'hover:shadow-md',
      )}
    >
      <div className="relative h-40 w-full overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={displayName}
          loading="lazy"
          onError={() => setImgSrc(foodFallbackUrl)}
          className={cn(
            'h-full w-full object-cover transition-transform duration-300',
            item.isAvailable && 'hover:scale-105',
            !item.isAvailable && 'grayscale-[45%]',
          )}
        />
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-1 shadow-xs backdrop-blur-xs">
          <DietaryIndicator type={item.dietaryType} label={dietaryLabel} showLabel />
        </div>

        {!item.isAvailable ? (
          <div className="absolute right-2.5 top-2.5">
            <Badge variant="danger">{t.unavailableLabel}</Badge>
          </div>
        ) : (
          cartQuantity > 0 && (
            <div className="absolute right-2.5 top-2.5">
              <Badge variant="success" className="gap-1 shadow-xs">
                <Check className="h-3 w-3" />
                <span>
                  {t.inCartLabel}: {cartQuantity}
                </span>
              </Badge>
            </div>
          )
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-bold leading-snug text-brand-ink">
            {displayName}
          </h3>
          <span className="shrink-0 font-display text-base font-bold text-brand-ink tabular-nums">
            {formatCurrency(item.price)}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-brand-muted line-clamp-2">{displayDesc}</p>

        <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-surface-soft px-3 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!item.isAvailable || effectiveQty === 0}
              onClick={handleDecrease}
              aria-label={`Decrease ${displayName} quantity`}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition-colors hover:bg-brand-border/60 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span
              aria-label={`${displayName} quantity`}
              className="w-6 text-center text-sm font-bold text-brand-ink tabular-nums"
            >
              {effectiveQty}
            </span>
            <button
              type="button"
              disabled={!item.isAvailable}
              onClick={handleIncrease}
              aria-label={`Increase ${displayName} quantity`}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition-colors hover:bg-brand-border/60 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-wider text-brand-muted">
              {t.itemSubtotalLabel}
            </p>
            <p className="font-display text-sm font-bold text-brand-ink tabular-nums">
              {formatCurrency(itemSubtotal)}
            </p>
          </div>
        </div>

        <Button
          variant={item.isAvailable ? 'secondary' : 'outline'}
          size="md"
          fullWidth
          disabled={!item.isAvailable}
          leftIcon={<ShoppingBag className="h-4 w-4" />}
          onClick={handleAddToCart}
        >
          {item.isAvailable ? t.addToCartButton : t.unavailableLabel}
        </Button>
      </div>
    </Card>
  )
}

