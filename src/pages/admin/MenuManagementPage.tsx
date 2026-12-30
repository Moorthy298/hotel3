import { useMemo, useState } from 'react'
import { Check, ListChecks, Save, Search } from 'lucide-react'
import { DietaryIndicator } from '../../customer/DietaryIndicator'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import type { DietaryType, MealType } from '../../types'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'
import { updateRestaurantStore } from '../../utils/restaurantStore'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  PageHeader,
  Tabs,
} from '../../components/ui'

const MEAL_CARDS: Array<{ id: MealType; title: string; subtitle: string }> = [
  { id: 'breakfast', title: 'Breakfast', subtitle: 'Morning tiffin & breakfast menu' },
  { id: 'lunch', title: 'Lunch', subtitle: 'Midday meals, biryani & curries' },
  { id: 'dinner', title: 'Dinner', subtitle: 'Evening grill, noodles & tiffin' },
]

export function MenuManagementPage() {
  const { foods, categories, enabledMeals } = useRestaurantStore()

  const [draftEnabledMeals, setDraftEnabledMeals] = useState<Record<MealType, boolean>>(
    () => ({ ...enabledMeals }),
  )
  const [draftAssignments, setDraftAssignments] = useState<Record<string, MealType[]>>(() =>
    Object.fromEntries(foods.map((f) => [f.id, [...f.mealTypes]])),
  )

  const [managingMeal, setManagingMeal] = useState<MealType | null>(null)
  const [modalSelectedIds, setModalSelectedIds] = useState<Set<string>>(new Set())
  const [modalDietaryFilter, setModalDietaryFilter] = useState<'all' | DietaryType>('all')
  const [modalSearch, setModalSearch] = useState('')
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.nameEn])),
    [categories],
  )

  const getFoodMeals = (foodId: string, fallback: MealType[]): MealType[] =>
    draftAssignments[foodId] ?? fallback

  const handleToggleMeal = (meal: MealType) => {
    const nextEnabled = { ...draftEnabledMeals, [meal]: !draftEnabledMeals[meal] }
    setDraftEnabledMeals(nextEnabled)
    updateRestaurantStore((store) => ({
      ...store,
      enabledMeals: nextEnabled,
    }))
    setSavedNotice(
      `${meal.charAt(0).toUpperCase() + meal.slice(1)} turned ${nextEnabled[meal] ? 'ON' : 'OFF'} for Customer Panel.`,
    )
    window.setTimeout(() => setSavedNotice(null), 3000)
  }

  const handleSaveCard = (meal: MealType, title: string) => {
    updateRestaurantStore((store) => ({
      ...store,
      enabledMeals: { ...draftEnabledMeals },
      foods: store.foods.map((f) => ({
        ...f,
        mealTypes: draftAssignments[f.id] ?? f.mealTypes,
      })),
    }))
    setSavedNotice(`${title} (${draftEnabledMeals[meal] ? 'ON' : 'OFF'}) saved to store.`)
    window.setTimeout(() => setSavedNotice(null), 3000)
  }

  const openManageModal = (meal: MealType) => {
    const currentIds = new Set(
      foods.filter((f) => getFoodMeals(f.id, f.mealTypes).includes(meal)).map((f) => f.id),
    )
    setModalSelectedIds(currentIds)
    setModalDietaryFilter('all')
    setModalSearch('')
    setManagingMeal(meal)
  }

  const toggleModalFood = (foodId: string) => {
    setModalSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(foodId)) next.delete(foodId)
      else next.add(foodId)
      return next
    })
  }

  const saveManageModal = () => {
    if (!managingMeal) return
    const nextAssignments: Record<string, MealType[]> = {}
    for (const f of foods) {
      const base = getFoodMeals(f.id, f.mealTypes)
      const shouldInclude = modalSelectedIds.has(f.id)
      const hasMeal = base.includes(managingMeal)
      if (shouldInclude && !hasMeal) {
        nextAssignments[f.id] = [...base, managingMeal]
      } else if (!shouldInclude && hasMeal) {
        nextAssignments[f.id] = base.filter((m) => m !== managingMeal)
      } else {
        nextAssignments[f.id] = base
      }
    }

    setDraftAssignments(nextAssignments)
    updateRestaurantStore((store) => ({
      ...store,
      enabledMeals: { ...draftEnabledMeals },
      foods: store.foods.map((f) => ({
        ...f,
        mealTypes: nextAssignments[f.id] ?? f.mealTypes,
      })),
    }))

    setSavedNotice(`Updated food assignments for ${managingMeal.toUpperCase()}.`)
    setManagingMeal(null)
    window.setTimeout(() => setSavedNotice(null), 3000)
  }

  const modalFilteredFoods = useMemo(() => {
    const q = modalSearch.trim().toLowerCase()
    return foods.filter((f) => {
      if (modalDietaryFilter !== 'all' && f.dietaryType !== modalDietaryFilter) return false
      if (q && !f.nameEn.toLowerCase().includes(q) && !f.nameTa.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [foods, modalDietaryFilter, modalSearch])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Management"
        description="Independently toggle Breakfast, Lunch, and Dinner ON or OFF and assign food items to each meal."
      />

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {MEAL_CARDS.map((meal) => {
          const isOn = draftEnabledMeals[meal.id]
          const assigned = foods.filter((f) => getFoodMeals(f.id, f.mealTypes).includes(meal.id))
          const vegItems = assigned.filter((f) => f.dietaryType === 'veg')
          const nonVegItems = assigned.filter((f) => f.dietaryType === 'non-veg')

          return (
            <Card key={meal.id} className="flex flex-col justify-between">
              <CardHeader>
                <div>
                  <CardTitle className="text-lg">{meal.title}</CardTitle>
                  <CardDescription>{meal.subtitle}</CardDescription>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-label={`${meal.title} toggle`}
                  onClick={() => handleToggleMeal(meal.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                    isOn
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-brand-border bg-brand-surface-soft text-brand-muted',
                  )}
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 rounded-full',
                      isOn ? 'bg-white' : 'bg-brand-muted',
                    )}
                  />
                  <span>{isOn ? 'ON' : 'OFF'}</span>
                </button>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-brand-border bg-brand-surface-soft p-2.5">
                    <p className="text-[10px] font-medium uppercase text-brand-muted">Assigned</p>
                    <p className="font-display text-lg font-bold text-brand-ink tabular-nums">
                      {assigned.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5">
                    <p className="text-[10px] font-medium uppercase text-emerald-700">Veg</p>
                    <p className="font-display text-lg font-bold text-emerald-800 tabular-nums">
                      {vegItems.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-2.5">
                    <p className="text-[10px] font-medium uppercase text-rose-700">Non-Veg</p>
                    <p className="font-display text-lg font-bold text-rose-800 tabular-nums">
                      {nonVegItems.length}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-brand-primary">Assigned Food Items</p>
                  <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                    {assigned.length === 0 ? (
                      <p className="py-3 text-xs text-brand-muted">No food items assigned yet.</p>
                    ) : (
                      assigned.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-surface-soft/70 px-2.5 py-1.5 text-xs"
                        >
                          <span className="flex items-center gap-1.5 truncate font-medium text-brand-ink">
                            <DietaryIndicator type={item.dietaryType} />
                            <span className="truncate">{item.nameEn}</span>
                          </span>
                          <span className="shrink-0 text-brand-muted tabular-nums">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  leftIcon={<ListChecks className="h-3.5 w-3.5" />}
                  onClick={() => openManageModal(meal.id)}
                >
                  Manage Food Items
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  leftIcon={<Save className="h-3.5 w-3.5" />}
                  onClick={() => handleSaveCard(meal.id, meal.title)}
                >
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>

      <Modal
        isOpen={Boolean(managingMeal)}
        onClose={() => setManagingMeal(null)}
        title={`Manage Food Items — ${managingMeal ? managingMeal.toUpperCase() : ''}`}
        description="Select or deselect food items to display in this meal menu."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setManagingMeal(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={saveManageModal}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              items={[
                { id: 'all', label: 'All', count: foods.length },
                { id: 'veg', label: 'Veg', count: foods.filter((f) => f.dietaryType === 'veg').length },
                {
                  id: 'non-veg',
                  label: 'Non-Veg',
                  count: foods.filter((f) => f.dietaryType === 'non-veg').length,
                },
              ]}
              activeId={modalDietaryFilter}
              onChange={(id) => setModalDietaryFilter(id as 'all' | DietaryType)}
            />
            <Input
              value={modalSearch}
              onChange={(e) => setModalSearch(e.target.value)}
              placeholder="Search dishes..."
              leftIcon={<Search className="h-3.5 w-3.5" />}
              className="sm:w-48"
            />
          </div>

          <div className="max-h-[52vh] divide-y divide-brand-border overflow-y-auto rounded-xl border border-brand-border">
            {modalFilteredFoods.map((item) => {
              const checked = modalSelectedIds.has(item.id)
              return (
                <label
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-brand-surface-soft/60 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModalFood(item.id)}
                      className="h-4 w-4 rounded border-brand-border text-brand-primary"
                    />
                    <DietaryIndicator type={item.dietaryType} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-brand-ink">{item.nameEn}</p>
                      <p className="text-xs text-brand-muted">
                        {categoryMap.get(item.categoryId) ?? '—'} · {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!item.isEnabled && <Badge variant="neutral">Inactive</Badge>}
                    {!item.isAvailable && <Badge variant="danger">Unavailable</Badge>}
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      </Modal>
    </div>
  )
}


