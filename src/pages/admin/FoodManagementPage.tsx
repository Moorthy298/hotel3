import { useMemo, useState, type ChangeEvent } from 'react'
import { Edit2, Plus, Search, Sparkles, Trash2, Upload } from 'lucide-react'
import { foodFallbackUrl } from '../../assets'
import { DietaryIndicator } from '../../customer/DietaryIndicator'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import type { DietaryType, MealType } from '../../types'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'
import {
  updateRestaurantStore,
  type AdminFoodRecord,
} from '../../utils/restaurantStore'
import {
  Badge,
  Button,
  Card,
  CardContent,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
  type TableColumn,
} from '../../components/ui'

interface FoodFormState {
  id: string
  nameEn: string
  nameTa: string
  descriptionEn: string
  categoryId: string
  dietaryType: DietaryType
  mealTypes: MealType[]
  image: string
  price: string
  isAvailable: boolean
  isEnabled: boolean
}

const ALL_MEALS: Array<{ id: MealType; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
]

export function FoodManagementPage() {
  const { categories, foods } = useRestaurantStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dietaryFilter, setDietaryFilter] = useState<'all' | DietaryType>('all')
  const [mealFilter, setMealFilter] = useState<'all' | MealType>('all')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<FoodFormState | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminFoodRecord | null>(null)

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.nameEn])),
    [categories],
  )

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return foods.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false
      if (dietaryFilter !== 'all' && item.dietaryType !== dietaryFilter) return false
      if (mealFilter !== 'all' && !item.mealTypes.includes(mealFilter)) return false
      if (
        q &&
        !item.nameEn.toLowerCase().includes(q) &&
        !item.nameTa.toLowerCase().includes(q) &&
        !item.id.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [foods, searchQuery, categoryFilter, dietaryFilter, mealFilter])

  const openAddModal = () => {
    const autoId = `custom-food-${Date.now().toString().slice(-6)}`
    setEditingId(null)
    setFormError(null)
    setFormState({
      id: autoId,
      nameEn: '',
      nameTa: '',
      descriptionEn: '',
      categoryId: categories[0]?.id ?? '',
      dietaryType: 'veg',
      mealTypes: ['lunch'],
      image: foodFallbackUrl,
      price: '',
      isAvailable: true,
      isEnabled: true,
    })
    setIsFormOpen(true)
  }

  const openEditModal = (item: AdminFoodRecord) => {
    setEditingId(item.id)
    setFormError(null)
    setFormState({
      id: item.id,
      nameEn: item.nameEn,
      nameTa: item.nameTa,
      descriptionEn: item.descriptionEn,
      categoryId: item.categoryId,
      dietaryType: item.dietaryType,
      mealTypes: [...item.mealTypes],
      image: item.image,
      price: String(item.price),
      isAvailable: item.isAvailable,
      isEnabled: item.isEnabled,
    })
    setIsFormOpen(true)
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !formState) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => (prev ? { ...prev, image: reader.result as string } : prev))
      }
    }
    reader.readAsDataURL(file)
  }

  const toggleFormMeal = (meal: MealType) => {
    if (!formState) return
    const exists = formState.mealTypes.includes(meal)
    const nextMeals = exists
      ? formState.mealTypes.filter((m) => m !== meal)
      : [...formState.mealTypes, meal]
    setFormState({ ...formState, mealTypes: nextMeals })
  }

  const handleSaveForm = () => {
    if (!formState) return
    const trimmedEn = formState.nameEn.trim()
    const trimmedTa = formState.nameTa.trim()

    if (!trimmedEn || !trimmedTa) {
      setFormError('Both Food Name (English) and Food Name (Tamil) are required.')
      return
    }
    if (formState.mealTypes.length === 0) {
      setFormError('Select at least one meal assignment (Breakfast, Lunch, or Dinner).')
      return
    }
    const parsedPrice = Number(formState.price)
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Enter a valid Food Price (INR) greater than 0.')
      return
    }

    const isDuplicate = foods.some(
      (f) =>
        f.id !== editingId &&
        f.nameEn.trim().toLowerCase() === trimmedEn.toLowerCase() &&
        f.dietaryType === formState.dietaryType,
    )
    if (isDuplicate) {
      setFormError(`"${trimmedEn}" (${formState.dietaryType}) already exists in Food Management.`)
      return
    }

    const nextRecord: AdminFoodRecord = {
      id: formState.id,
      nameEn: trimmedEn,
      nameTa: trimmedTa,
      descriptionEn: formState.descriptionEn.trim() || 'Freshly prepared at Prakash Restaurant.',
      descriptionTa: formState.descriptionEn.trim() || 'பிரகாஷ் உணவகத்தின் சிறப்பு உணவு.',
      categoryId: formState.categoryId,
      dietaryType: formState.dietaryType,
      mealTypes: formState.mealTypes,
      image: formState.image.trim() || foodFallbackUrl,
      price: Number(parsedPrice.toFixed(2)),
      isAvailable: formState.isAvailable,
      isEnabled: formState.isEnabled,
    }

    updateRestaurantStore((store) => ({
      ...store,
      foods: editingId
        ? store.foods.map((f) => (f.id === editingId ? nextRecord : f))
        : [nextRecord, ...store.foods],
    }))

    setIsFormOpen(false)
    setFormState(null)
  }

  const toggleFlag = (id: string, field: 'isEnabled' | 'isAvailable') => {
    updateRestaurantStore((store) => ({
      ...store,
      foods: store.foods.map((f) => (f.id === id ? { ...f, [field]: !f[field] } : f)),
    }))
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    updateRestaurantStore((store) => ({
      ...store,
      foods: store.foods.filter((f) => f.id !== deleteTarget.id),
    }))
    setDeleteTarget(null)
  }

  const columns: TableColumn<AdminFoodRecord>[] = [
    {
      key: 'food',
      header: 'Dish',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image}
            alt={row.nameEn}
            onError={(e) => {
              e.currentTarget.src = foodFallbackUrl
            }}
            className="h-11 w-11 shrink-0 rounded-lg object-cover bg-slate-100"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <DietaryIndicator type={row.dietaryType} />
              <span className="font-semibold text-brand-ink">{row.nameEn}</span>
            </div>
            <p className="text-xs text-brand-muted">{row.nameTa}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <Badge variant="neutral">{categoryNameById.get(row.categoryId) ?? 'Uncategorized'}</Badge>
      ),
    },
    {
      key: 'meals',
      header: 'Meals',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.mealTypes.map((m) => (
            <Badge key={m} variant="info" className="capitalize text-[10px]">
              {m}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-brand-ink tabular-nums">
          {formatCurrency(row.price)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status / Availability',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => toggleFlag(row.id, 'isEnabled')}
            className="cursor-pointer"
          >
            <Badge variant={row.isEnabled ? 'success' : 'neutral'} dot>
              {row.isEnabled ? 'Active' : 'Inactive'}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => toggleFlag(row.id, 'isAvailable')}
            className="cursor-pointer"
          >
            <Badge variant={row.isAvailable ? 'primary' : 'danger'} dot>
              {row.isAvailable ? 'Available' : 'Unavailable'}
            </Badge>
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${row.nameEn}`}
            onClick={() => openEditModal(row)}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${row.nameEn}`}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Food Management"
        description="Manage all restaurant dishes, custom food items, prices, meal assignments, and live customer availability."
      />

      <Card className="border-brand-primary/40 bg-brand-surface-soft">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Custom Food Item Management</span>
            </div>
            <h2 className="font-display text-lg font-bold text-brand-ink">
              Add Custom Food Item
            </h2>
            <p className="text-xs text-brand-muted">
              Create new dishes with English & Tamil names, image upload, INR pricing, category,
              Veg/Non-Veg type, and meal assignments.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openAddModal}
            className="shrink-0"
          >
            + Add Custom Food Item
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search English or Tamil name..."
          leftIcon={<Search className="h-4 w-4" />}
        />
        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nameEn}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by Veg or Non-Veg"
          value={dietaryFilter}
          onChange={(e) => setDietaryFilter(e.target.value as 'all' | DietaryType)}
        >
          <option value="all">Veg & Non-Veg</option>
          <option value="veg">Veg Only</option>
          <option value="non-veg">Non-Veg Only</option>
        </Select>
        <Select
          aria-label="Filter by Meal"
          value={mealFilter}
          onChange={(e) => setMealFilter(e.target.value as 'all' | MealType)}
        >
          <option value="all">All Meals</option>
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredFoods}
        keyExtractor={(row) => row.id}
        emptyTitle="No matching food items"
        emptyDescription="Adjust filters or click + Add Custom Food Item to create a dish."
      />

      <Modal
        isOpen={isFormOpen && Boolean(formState)}
        onClose={() => setIsFormOpen(false)}
        title={editingId ? 'Edit Custom Food Item' : 'Add Custom Food Item'}
        description="Complete all required fields to publish to Food Management and selected meal menus."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveForm}>
              Save Food Item
            </Button>
          </>
        }
      >
        {formState && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Food Name (English)" htmlFor="food-name-en" required>
                <Input
                  id="food-name-en"
                  value={formState.nameEn}
                  onChange={(e) => setFormState({ ...formState, nameEn: e.target.value })}
                  placeholder="e.g., Ghee Roast Dosa"
                />
              </FormField>
              <FormField label="Food Name (Tamil)" htmlFor="food-name-ta" required>
                <Input
                  id="food-name-ta"
                  value={formState.nameTa}
                  onChange={(e) => setFormState({ ...formState, nameTa: e.target.value })}
                  placeholder="எ.கா., நெய் ரோஸ்ட் தோசை"
                />
              </FormField>
            </div>

            <FormField label="Food Description" htmlFor="food-desc">
              <Textarea
                id="food-desc"
                value={formState.descriptionEn}
                onChange={(e) => setFormState({ ...formState, descriptionEn: e.target.value })}
                placeholder="Short dish description..."
              />
            </FormField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Food Price (INR)" htmlFor="food-price" required>
                <Input
                  id="food-price"
                  type="number"
                  min={1}
                  placeholder="e.g., 120"
                  value={formState.price}
                  onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                />
              </FormField>

              <FormField label="Food Category" htmlFor="food-cat">
                <Select
                  id="food-cat"
                  value={formState.categoryId}
                  onChange={(e) => setFormState({ ...formState, categoryId: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-brand-ink">Food Type</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['veg', 'non-veg'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormState({ ...formState, dietaryType: type })}
                      className={cn(
                        'flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold cursor-pointer',
                        formState.dietaryType === type
                          ? 'border-brand-primary bg-brand-surface-soft text-brand-primary ring-1 ring-brand-accent'
                          : 'border-brand-border bg-white text-brand-muted',
                      )}
                    >
                      <DietaryIndicator type={type} />
                      <span>{type === 'veg' ? 'Veg' : 'Non-Veg'}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-brand-ink">
                  Meal Assignment
                </span>
                <div className="flex flex-wrap gap-3 pt-1.5">
                  {ALL_MEALS.map((m) => (
                    <label
                      key={m.id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-ink cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formState.mealTypes.includes(m.id)}
                        onChange={() => toggleFormMeal(m.id)}
                        className="h-4 w-4 rounded border-brand-border text-brand-primary"
                      />
                      <span>{m.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface-soft p-3">
              <img
                src={formState.image || foodFallbackUrl}
                alt="Food preview"
                onError={(e) => {
                  e.currentTarget.src = foodFallbackUrl
                }}
                className="h-16 w-16 shrink-0 rounded-xl object-cover border border-brand-border"
              />
              <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                <FormField label="Food Image URL" htmlFor="food-image">
                  <Input
                    id="food-image"
                    value={formState.image}
                    onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                  />
                </FormField>
                <FormField label="Food Image Upload" htmlFor="food-upload">
                  <label className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-brand-primary bg-white px-3 text-xs font-medium text-brand-primary hover:bg-brand-border/60">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Image</span>
                    <input
                      id="food-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </FormField>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Food Availability" htmlFor="food-availability">
                <Select
                  id="food-availability"
                  value={formState.isAvailable ? 'available' : 'unavailable'}
                  onChange={(e) =>
                    setFormState({ ...formState, isAvailable: e.target.value === 'available' })
                  }
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </Select>
              </FormField>

              <FormField label="Food Status" htmlFor="food-status">
                <Select
                  id="food-status"
                  value={formState.isEnabled ? 'active' : 'inactive'}
                  onChange={(e) =>
                    setFormState({ ...formState, isEnabled: e.target.value === 'active' })
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </FormField>
            </div>

            {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Food Deletion"
        description="This will remove the dish from both Admin Catalog and Customer Menu while preserving historical order records."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete Food Item
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-ink">
          Are you sure you want to delete <strong>{deleteTarget?.nameEn}</strong>?
        </p>
      </Modal>
    </div>
  )
}

