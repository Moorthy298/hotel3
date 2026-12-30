import { useMemo, useState } from 'react'
import { Check, Save, Search } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import type { MealType } from '../../types'
import { formatCurrency } from '../../utils/format'
import { updateRestaurantStore, type AdminFoodRecord } from '../../utils/restaurantStore'
import {
  Badge,
  Button,
  Card,
  CardContent,
  DataTable,
  Input,
  PageHeader,
  Select,
  type TableColumn,
} from '../../components/ui'

export function PriceManagementPage() {
  const { categories, foods } = useRestaurantStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [mealFilter, setMealFilter] = useState<'all' | MealType>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.nameEn])),
    [categories],
  )

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return foods.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false
      if (mealFilter !== 'all' && !item.mealTypes.includes(mealFilter)) return false
      if (q && !item.nameEn.toLowerCase().includes(q) && !item.nameTa.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [foods, searchQuery, mealFilter, categoryFilter])

  const handleSaveAll = () => {
    let changedCount = 0
    updateRestaurantStore((store) => ({
      ...store,
      foods: store.foods.map((f) => {
        const raw = draftPrices[f.id]
        if (raw === undefined) return f
        const num = Number(raw)
        if (Number.isNaN(num) || num <= 0 || num === f.price) return f
        changedCount += 1
        return { ...f, price: Number(num.toFixed(2)) }
      }),
    }))
    setDraftPrices({})
    setSavedNotice(
      changedCount > 0
        ? `Updated ${changedCount} item price(s). Future customer orders will use these prices.`
        : 'All prices are up to date.',
    )
    window.setTimeout(() => setSavedNotice(null), 3500)
  }

  const columns: TableColumn<AdminFoodRecord>[] = [
    {
      key: 'name',
      header: 'Food Item',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.nameEn}</p>
          <p className="text-xs text-slate-500">{row.nameTa}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{categoryMap.get(row.categoryId) ?? '—'}</Badge>,
    },
    {
      key: 'currentPrice',
      header: 'Current Price',
      align: 'right',
      render: (row) => (
        <span className="font-medium text-slate-700 tabular-nums">
          {formatCurrency(row.price)}
        </span>
      ),
    },
    {
      key: 'newPrice',
      header: 'Edit Price (INR)',
      align: 'right',
      render: (row) => (
        <div className="ml-auto w-28">
          <Input
            type="number"
            min={1}
            aria-label={`Price for ${row.nameEn}`}
            value={draftPrices[row.id] ?? String(row.price)}
            onChange={(e) =>
              setDraftPrices((prev) => ({ ...prev, [row.id]: e.target.value }))
            }
            className="h-8 text-right font-mono text-xs"
          />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Price Management"
        description="Update INR dish prices. Future customer orders use updated prices while historical orders preserve their original prices."
        actions={
          <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={handleSaveAll}>
            Save Updated Prices
          </Button>
        }
      />

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      <Card>
        <CardContent className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-3">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food item..."
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            aria-label="Filter by meal"
            value={mealFilter}
            onChange={(e) => setMealFilter(e.target.value as 'all' | MealType)}
          >
            <option value="all">All Meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
          </Select>
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameEn}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filtered}
        keyExtractor={(row) => row.id}
        emptyTitle="No matching food items"
        emptyDescription="Clear filters to view and edit dish prices."
      />
    </div>
  )
}
