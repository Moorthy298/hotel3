import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  Armchair,
  Check,
  CheckCircle2,
  Globe,
  UtensilsCrossed,
} from 'lucide-react'
import { dietaryCategoryCards } from '../../data'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { DietaryIndicator } from '../../customer/DietaryIndicator'
import { FloatingCartButton } from '../../customer/FloatingCartButton'
import { FoodItemCard } from '../../customer/FoodItemCard'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import type { FoodItem, MealType } from '../../types'
import { cn } from '../../utils/cn'
import { Badge, Button, Card, CardContent, EmptyState } from '../../components/ui'

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner']

export function FoodMenuPage() {
  const {
    selectedLanguageCode,
    selectedTableNumber,
    selectedMealType,
    setSelectedMealType,
    selectedDietaryCategory,
    setSelectedDietaryCategory,
    cartItems,
    addDraftItem,
    cartSummary,
  } = useCustomerSession()

  const { settings, categories, foods, enabledMeals } = useRestaurantStore()
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const enabledMealList = useMemo(
    () => MEAL_ORDER.filter((m) => enabledMeals[m]),
    [enabledMeals],
  )

  const activeMeal: MealType | null = useMemo(() => {
    if (enabledMealList.length === 0) return null
    if (selectedMealType && enabledMeals[selectedMealType]) {
      return selectedMealType
    }
    return enabledMealList[0]
  }, [enabledMealList, enabledMeals, selectedMealType])

  const enabledCategoryIds = useMemo(
    () => new Set(categories.filter((c) => c.isEnabled).map((c) => c.id)),
    [categories],
  )

  const activeMealItems = useMemo(() => {
    if (!activeMeal) return []
    return foods.filter(
      (item) =>
        item.isEnabled &&
        enabledCategoryIds.has(item.categoryId) &&
        item.mealTypes.includes(activeMeal),
    )
  }, [activeMeal, enabledCategoryIds, foods])

  const vegCount = useMemo(
    () => activeMealItems.filter((i) => i.dietaryType === 'veg').length,
    [activeMealItems],
  )
  const nonVegCount = useMemo(
    () => activeMealItems.filter((i) => i.dietaryType === 'non-veg').length,
    [activeMealItems],
  )

  const groupedSections = useMemo(() => {
    if (!activeMeal) return []
    const sortedCats = [...categories]
      .filter((c) => c.isEnabled)
      .sort((a, b) => a.sortOrder - b.sortOrder)

    return sortedCats
      .map((cat) => ({
        category: cat,
        items: activeMealItems.filter(
          (item) =>
            item.categoryId === cat.id && item.dietaryType === selectedDietaryCategory,
        ),
      }))
      .filter((section) => section.items.length > 0)
  }, [activeMeal, activeMealItems, categories, selectedDietaryCategory])

  if (!selectedLanguageCode || !selectedTableNumber) {
    return <Navigate to={ROUTES.CUSTOMER.ROOT} replace />
  }

  const isTamil = selectedLanguageCode === 'ta'
  const t = getCustomerTranslations(selectedLanguageCode)
  const languageLabel = isTamil ? 'தமிழ் (Tamil)' : 'English'

  const getMealLabel = (meal: MealType): string => {
    if (meal === 'breakfast') return t.breakfastLabel
    if (meal === 'lunch') return t.lunchLabel
    return t.dinnerLabel
  }

  const handleAddToCart = (dish: FoodItem, quantity: number) => {
    if (activeMeal) {
      setSelectedMealType(activeMeal)
    }
    addDraftItem(
      {
        menuItemId: dish.id,
        name: dish.nameEn,
        nameTa: dish.nameTa,
        unitPrice: dish.price,
        dietaryType: dish.dietaryType,
        image: dish.image,
      },
      quantity,
    )

    setToastMessage(t.addedToCartToast)
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 2200)
  }

  return (
    <div className="space-y-5 pb-14">
      {/* Success Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-brand-primary/40 bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-brand-secondary" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Guest Session Banner */}
      <Card className="border-brand-primary bg-brand-primary text-white">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-base font-bold text-white">
              {settings.name}
            </span>
            {activeMeal && (
              <Badge variant="primary" className="bg-brand-secondary text-brand-ink border-brand-primary/40">
                {getMealLabel(activeMeal)}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
              <Armchair className="h-3.5 w-3.5 text-brand-secondary shrink-0" />
              <span className="truncate font-semibold text-white">{selectedTableNumber}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
              <Globe className="h-3.5 w-3.5 text-brand-secondary shrink-0" />
              <span className="truncate font-semibold text-white">{languageLabel}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {enabledMealList.length === 0 || !activeMeal ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title={t.noMealsEnabledTitle}
          description={t.noMealsEnabledDescription}
        />
      ) : (
        <>
          {/* Admin-Enabled Meal Selection */}
          <section aria-labelledby="meal-selection-heading" className="space-y-2.5">
            <h2
              id="meal-selection-heading"
              className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink"
            >
              {t.selectMealTitle}
            </h2>

            <div
              className={cn(
                'grid gap-2.5',
                enabledMealList.length === 1
                  ? 'grid-cols-1'
                  : enabledMealList.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3',
              )}
              role="radiogroup"
              aria-label={t.selectMealTitle}
            >
              {enabledMealList.map((meal) => {
                const isSelected = activeMeal === meal
                const count = foods.filter(
                  (f) =>
                    f.isEnabled &&
                    enabledCategoryIds.has(f.categoryId) &&
                    f.mealTypes.includes(meal),
                ).length

                return (
                  <button
                    key={meal}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedMealType(meal)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-2xl border px-3 py-3 text-center transition-all cursor-pointer',
                      isSelected
                        ? 'border-brand-primary bg-brand-primary text-white ring-2 ring-brand-accent shadow-xs'
                        : 'border-brand-border bg-white text-brand-ink hover:border-brand-primary hover:bg-brand-surface-soft',
                    )}
                  >
                    <span className="font-display text-sm font-bold">{getMealLabel(meal)}</span>
                    <span
                      className={cn(
                        'mt-0.5 text-[11px] tabular-nums',
                        isSelected ? 'text-brand-secondary' : 'text-brand-muted',
                      )}
                    >
                      {count} {t.itemsCountLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Veg / Non-Veg Category Cards */}
          <section aria-labelledby="dietary-category-heading" className="space-y-3">
            <h2
              id="dietary-category-heading"
              className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink"
            >
              {t.chooseCategoryTitle}
            </h2>

            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.chooseCategoryTitle}>
              {dietaryCategoryCards.map((cat) => {
                const isSelected = selectedDietaryCategory === cat.id
                const count = cat.id === 'veg' ? vegCount : nonVegCount
                const label = isTamil ? cat.nameTa : cat.nameEn
                const tagline = isTamil ? cat.taglineTa : cat.taglineEn

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedDietaryCategory(cat.id)}
                    className={cn(
                      'group relative overflow-hidden rounded-2xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                      isSelected
                        ? 'border-brand-primary ring-2 ring-brand-accent shadow-sm'
                        : 'border-brand-border hover:border-brand-accent',
                    )}
                  >
                    <div className="relative h-24 w-full overflow-hidden bg-slate-100">
                      <img
                        src={cat.image}
                        alt={label}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                      <div className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5">
                        <DietaryIndicator type={cat.id} label={label} showLabel />
                      </div>
                      {isSelected && (
                        <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-secondary text-brand-ink shadow-xs">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        </span>
                      )}
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-baseline justify-between text-white">
                        <span className="font-display text-sm font-bold">{label}</span>
                        <span className="text-[11px] text-slate-200 tabular-nums">
                          {count} {t.itemsCountLabel}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white px-3 py-2">
                      <p className="truncate text-[11px] text-brand-muted">{tagline}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Menu Food Grid Grouped by Sub-Category */}
          {groupedSections.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed className="h-6 w-6" />}
              title={t.noDishesForCategory}
              description={t.noDishesDescription}
              action={
                selectedDietaryCategory === 'non-veg' && vegCount > 0 ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedDietaryCategory('veg')}
                  >
                    {t.vegLabel} ({vegCount})
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-6">
              {groupedSections.map(({ category, items }) => (
                <section key={category.id} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-brand-border pb-2">
                    <h3 className="font-display text-base font-bold text-brand-ink">
                      {isTamil ? category.nameTa : category.nameEn}
                    </h3>
                    <Badge variant="neutral">
                      {items.length} {t.itemsCountLabel}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {items.map((record) => {
                      const inCartQty =
                        cartItems.find((c) => c.menuItemId === record.id)?.quantity ?? 0
                      const mappedItem: FoodItem = {
                        id: record.id,
                        nameEn: record.nameEn,
                        nameTa: record.nameTa,
                        descriptionEn: record.descriptionEn,
                        descriptionTa: record.descriptionTa,
                        categoryId: record.categoryId,
                        mealType: activeMeal,
                        dietaryType: record.dietaryType,
                        image: record.image,
                        price: record.price,
                        isAvailable: record.isAvailable,
                      }
                      return (
                        <FoodItemCard
                          key={record.id}
                          item={mappedItem}
                          languageCode={selectedLanguageCode}
                          t={t}
                          cartQuantity={inCartQty}
                          onAddToCart={handleAddToCart}
                        />
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {/* Floating Cart Button (only on Customer Food Menu Page) */}
      <FloatingCartButton
        totalItems={cartSummary.totalItems}
        ariaLabel={t.viewCartButton}
      />
    </div>
  )
}

