import { brandMarkUrl } from '../assets'
import { restaurantConfig } from '../config/restaurantConfig'
import { foodItems as baseFoodItems } from '../data/foodItems'
import type { DietaryType, MealType } from '../types'

const STORE_KEY = 'prakash_restaurant_admin_store_v1'
export const STORE_UPDATED_EVENT = 'temple-city-store-updated'

export interface AdminCategoryRecord {
  id: string
  nameEn: string
  nameTa: string
  foodType: 'veg' | 'non-veg' | 'both'
  mealTypes: MealType[]
  image: string
  isEnabled: boolean
  sortOrder: number
}

export interface AdminFoodRecord {
  id: string
  nameEn: string
  nameTa: string
  descriptionEn: string
  descriptionTa: string
  categoryId: string
  dietaryType: DietaryType
  mealTypes: MealType[]
  image: string
  price: number
  isAvailable: boolean
  isEnabled: boolean
}

export interface RestaurantSettingsState {
  name: string
  logoUrl: string
  address: string
  phone: string
  defaultLanguageCode: 'en' | 'ta'
  currencyCode: string
  currencySymbol: string
  gstRate: number
}

export interface RestaurantStoreState {
  settings: RestaurantSettingsState
  categories: AdminCategoryRecord[]
  foods: AdminFoodRecord[]
  reservedTables: Record<string, boolean>
  enabledMeals: Record<MealType, boolean>
}

const INITIAL_CATEGORIES: AdminCategoryRecord[] = [
  {
    id: 'acat-breakfast',
    nameEn: 'Breakfast',
    nameTa: 'காலை உணவு',
    foodType: 'veg',
    mealTypes: ['breakfast', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 1,
  },
  {
    id: 'acat-meals',
    nameEn: 'Meals',
    nameTa: 'சாப்பாடு',
    foodType: 'veg',
    mealTypes: ['lunch'],
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 2,
  },
  {
    id: 'acat-biryani',
    nameEn: 'Biryani',
    nameTa: 'பிரியாணி',
    foodType: 'both',
    mealTypes: ['lunch', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 3,
  },
  {
    id: 'acat-chicken',
    nameEn: 'Chicken',
    nameTa: 'சிக்கன்',
    foodType: 'non-veg',
    mealTypes: ['lunch', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 4,
  },
  {
    id: 'acat-mutton',
    nameEn: 'Mutton',
    nameTa: 'மட்டன்',
    foodType: 'non-veg',
    mealTypes: ['lunch'],
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 5,
  },
  {
    id: 'acat-rice',
    nameEn: 'Rice Varieties',
    nameTa: 'சாத வகைகள்',
    foodType: 'both',
    mealTypes: ['lunch', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 6,
  },
  {
    id: 'acat-noodles',
    nameEn: 'Noodles',
    nameTa: 'நூடுல்ஸ்',
    foodType: 'non-veg',
    mealTypes: ['lunch', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 7,
  },
  {
    id: 'acat-parotta',
    nameEn: 'Parotta',
    nameTa: 'பரோட்டா',
    foodType: 'non-veg',
    mealTypes: ['lunch', 'dinner'],
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 8,
  },
  {
    id: 'acat-tandoori',
    nameEn: 'Tandoori',
    nameTa: 'தந்தூரி',
    foodType: 'non-veg',
    mealTypes: ['dinner'],
    image:
      'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 9,
  },
  {
    id: 'acat-shawarma',
    nameEn: 'Shawarma',
    nameTa: 'ஷவர்மா',
    foodType: 'non-veg',
    mealTypes: ['dinner'],
    image:
      'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 10,
  },
  {
    id: 'acat-sides',
    nameEn: 'Side Dishes',
    nameTa: 'சைட் டிஷ்',
    foodType: 'veg',
    mealTypes: ['lunch'],
    image:
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
    sortOrder: 11,
  },
]

function mapLegacyCategoryToAdminCategory(legacyCatId: string, itemId: string): string {
  if (itemId.includes('parotta')) return 'acat-parotta'
  if (itemId.includes('biryani') || itemId.includes('kuska')) return 'acat-biryani'
  if (itemId.includes('noodles')) return 'acat-noodles'
  if (itemId.includes('tandoori')) return 'acat-tandoori'
  if (itemId.includes('shawarma')) return 'acat-shawarma'
  if (itemId.includes('rice')) return 'acat-rice'
  if (itemId.includes('chicken')) return 'acat-chicken'
  if (itemId.includes('mutton')) return 'acat-mutton'
  if (itemId.includes('full-meals')) return 'acat-meals'
  if (legacyCatId === 'fcat-lunch-veg-sides') return 'acat-sides'
  return 'acat-breakfast'
}

function buildInitialFoods(): AdminFoodRecord[] {
  const byKey = new Map<string, AdminFoodRecord>()

  for (const item of baseFoodItems) {
    const key = `${item.nameEn.toLowerCase()}__${item.dietaryType}`
    const existing = byKey.get(key)
    if (existing) {
      if (!existing.mealTypes.includes(item.mealType)) {
        existing.mealTypes.push(item.mealType)
      }
      continue
    }

    byKey.set(key, {
      id: item.id,
      nameEn: item.nameEn,
      nameTa: item.nameTa,
      descriptionEn: item.descriptionEn,
      descriptionTa: item.descriptionTa,
      categoryId: mapLegacyCategoryToAdminCategory(item.categoryId, item.id),
      dietaryType: item.dietaryType,
      mealTypes: [item.mealType],
      image: item.image,
      price: item.price,
      isAvailable: item.isAvailable,
      isEnabled: true,
    })
  }

  return Array.from(byKey.values())
}

export function getInitialRestaurantStore(): RestaurantStoreState {
  return {
    settings: {
      name: restaurantConfig.name,
      logoUrl: brandMarkUrl,
      address: restaurantConfig.address,
      phone: restaurantConfig.phone,
      defaultLanguageCode:
        restaurantConfig.customerPortal.defaultLanguageCode === 'ta' ? 'ta' : 'en',
      currencyCode: restaurantConfig.currency.code,
      currencySymbol: restaurantConfig.currency.symbol,
      gstRate: restaurantConfig.taxes.taxRate,
    },
    categories: INITIAL_CATEGORIES,
    foods: buildInitialFoods(),
    reservedTables: {
      'Table 09': true,
      'Table 18': true,
    },
    enabledMeals: {
      breakfast: true,
      lunch: true,
      dinner: true,
    },
  }
}

export function loadRestaurantStore(): RestaurantStoreState {
  if (typeof window === 'undefined') return getInitialRestaurantStore()
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) {
      const initial = getInitialRestaurantStore()
      window.localStorage.setItem(STORE_KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = JSON.parse(raw) as Partial<RestaurantStoreState>
    const fallback = getInitialRestaurantStore()
    return {
      settings: { ...fallback.settings, ...parsed.settings },
      categories: Array.isArray(parsed.categories) ? parsed.categories : fallback.categories,
      foods: Array.isArray(parsed.foods) ? parsed.foods : fallback.foods,
      reservedTables: parsed.reservedTables ?? fallback.reservedTables,
      enabledMeals: { ...fallback.enabledMeals, ...parsed.enabledMeals },
    }
  } catch {
    return getInitialRestaurantStore()
  }
}

export function saveRestaurantStore(next: RestaurantStoreState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT))
  } catch {
    // Ignore storage errors
  }
}

export function updateRestaurantStore(
  updater: (current: RestaurantStoreState) => RestaurantStoreState,
): RestaurantStoreState {
  const current = loadRestaurantStore()
  const next = updater(current)
  saveRestaurantStore(next)
  return next
}
