import { useMemo, useState } from 'react'
import { AlertTriangle, Edit2, Plus, Trash2 } from 'lucide-react'
import { foodFallbackUrl } from '../../assets'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import type { MealType } from '../../types'
import {
  updateRestaurantStore,
  type AdminCategoryRecord,
} from '../../utils/restaurantStore'
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  Select,
  type TableColumn,
} from '../../components/ui'

interface CategoryFormState {
  id: string
  nameEn: string
  nameTa: string
  foodType: 'veg' | 'non-veg' | 'both'
  mealTypes: MealType[]
  image: string
  isEnabled: boolean
}

const MEAL_OPTIONS: MealType[] = ['breakfast', 'lunch', 'dinner']

export function CategoryManagementPage() {
  const { categories, foods } = useRestaurantStore()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<CategoryFormState | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryRecord | null>(null)

  const itemCountByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const food of foods) {
      map.set(food.categoryId, (map.get(food.categoryId) ?? 0) + 1)
    }
    return map
  }, [foods])

  const openNewModal = () => {
    setEditingId(null)
    setFormError(null)
    setFormState({
      id: `acat-${Date.now().toString().slice(-5)}`,
      nameEn: '',
      nameTa: '',
      foodType: 'veg',
      mealTypes: ['lunch'],
      image: foodFallbackUrl,
      isEnabled: true,
    })
    setIsFormOpen(true)
  }

  const openEditModal = (cat: AdminCategoryRecord) => {
    setEditingId(cat.id)
    setFormError(null)
    setFormState({
      id: cat.id,
      nameEn: cat.nameEn,
      nameTa: cat.nameTa,
      foodType: cat.foodType,
      mealTypes: [...cat.mealTypes],
      image: cat.image,
      isEnabled: cat.isEnabled,
    })
    setIsFormOpen(true)
  }

  const toggleMeal = (meal: MealType) => {
    if (!formState) return
    const next = formState.mealTypes.includes(meal)
      ? formState.mealTypes.filter((m) => m !== meal)
      : [...formState.mealTypes, meal]
    setFormState({ ...formState, mealTypes: next })
  }

  const handleSave = () => {
    if (!formState) return
    if (!formState.nameEn.trim() || !formState.nameTa.trim()) {
      setFormError('Both English and Tamil category names are required.')
      return
    }

    updateRestaurantStore((store) => {
      const nextCat: AdminCategoryRecord = {
        id: formState.id,
        nameEn: formState.nameEn.trim(),
        nameTa: formState.nameTa.trim(),
        foodType: formState.foodType,
        mealTypes: formState.mealTypes.length > 0 ? formState.mealTypes : ['lunch'],
        image: formState.image.trim() || foodFallbackUrl,
        isEnabled: formState.isEnabled,
        sortOrder: editingId
          ? store.categories.find((c) => c.id === editingId)?.sortOrder ??
            store.categories.length + 1
          : store.categories.length + 1,
      }
      return {
        ...store,
        categories: editingId
          ? store.categories.map((c) => (c.id === editingId ? nextCat : c))
          : [...store.categories, nextCat],
      }
    })

    setIsFormOpen(false)
    setFormState(null)
  }

  const toggleCategoryEnabled = (id: string) => {
    updateRestaurantStore((store) => ({
      ...store,
      categories: store.categories.map((c) =>
        c.id === id ? { ...c, isEnabled: !c.isEnabled } : c,
      ),
    }))
  }

  const deleteCount = deleteTarget ? itemCountByCategory.get(deleteTarget.id) ?? 0 : 0

  const handleConfirmDelete = () => {
    if (!deleteTarget || deleteCount > 0) return
    updateRestaurantStore((store) => ({
      ...store,
      categories: store.categories.filter((c) => c.id !== deleteTarget.id),
    }))
    setDeleteTarget(null)
  }

  const columns: TableColumn<AdminCategoryRecord>[] = [
    {
      key: 'name',
      header: 'Category',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image}
            alt={row.nameEn}
            onError={(e) => {
              e.currentTarget.src = foodFallbackUrl
            }}
            className="h-10 w-10 rounded-lg object-cover bg-slate-100"
          />
          <div>
            <p className="font-semibold text-slate-900">{row.nameEn}</p>
            <p className="text-xs text-slate-500">{row.nameTa}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Food Type',
      render: (row) => (
        <Badge variant="neutral" className="uppercase text-[10px]">
          {row.foodType}
        </Badge>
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
      key: 'count',
      header: 'Dishes',
      align: 'center',
      render: (row) => (
        <Badge variant="neutral">{itemCountByCategory.get(row.id) ?? 0} items</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleCategoryEnabled(row.id)}
          className="cursor-pointer"
        >
          <Badge variant={row.isEnabled ? 'success' : 'neutral'} dot>
            {row.isEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-600 hover:bg-rose-50"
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
        title="Category Management"
        description="Manage restaurant food categories synced with Customer Menu sections."
        actions={
          <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openNewModal}>
            New Category
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={categories}
        keyExtractor={(row) => row.id}
        emptyTitle="No categories configured"
        emptyDescription="Create a category to organize food items."
      />

      <Modal
        isOpen={isFormOpen && Boolean(formState)}
        onClose={() => setIsFormOpen(false)}
        title={editingId ? 'Edit Category' : 'Create Category'}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editingId ? 'Save Changes' : 'Create Category'}
            </Button>
          </>
        }
      >
        {formState && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category ID" htmlFor="cat-id">
                <Input id="cat-id" value={formState.id} readOnly />
              </FormField>
              <FormField label="Food Type" htmlFor="cat-type">
                <Select
                  id="cat-type"
                  value={formState.foodType}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      foodType: e.target.value as 'veg' | 'non-veg' | 'both',
                    })
                  }
                >
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="both">Both (Veg & Non-Veg)</option>
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Name (English)" htmlFor="cat-en" required>
                <Input
                  id="cat-en"
                  value={formState.nameEn}
                  onChange={(e) => setFormState({ ...formState, nameEn: e.target.value })}
                />
              </FormField>
              <FormField label="Name (Tamil)" htmlFor="cat-ta" required>
                <Input
                  id="cat-ta"
                  value={formState.nameTa}
                  onChange={(e) => setFormState({ ...formState, nameTa: e.target.value })}
                />
              </FormField>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700">Meal Types</span>
              <div className="flex gap-4">
                {MEAL_OPTIONS.map((m) => (
                  <label key={m} className="inline-flex items-center gap-2 text-sm capitalize cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.mealTypes.includes(m)}
                      onChange={() => toggleMeal(m)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
            </div>

            <FormField label="Image URL" htmlFor="cat-img">
              <Input
                id="cat-img"
                value={formState.image}
                onChange={(e) => setFormState({ ...formState, image: e.target.value })}
              />
            </FormField>

            {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Close
            </Button>
            <Button variant="danger" disabled={deleteCount > 0} onClick={handleConfirmDelete}>
              Confirm Delete
            </Button>
          </>
        }
      >
        {deleteCount > 0 ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>{deleteTarget?.nameEn}</strong> currently contains{' '}
              <strong>{deleteCount}</strong> food item(s). Reassign or delete those dishes in
              Food Management before deleting this category.
            </span>
          </div>
        ) : (
          <p className="text-sm text-slate-700">
            Are you sure you want to delete empty category{' '}
            <strong>{deleteTarget?.nameEn}</strong>?
          </p>
        )}
      </Modal>
    </div>
  )
}
