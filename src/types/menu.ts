import type { BaseEntity } from './common'

export type DietaryTag = 'veg' | 'vegan' | 'gluten-free' | 'chef-special' | 'spicy'

export type MealType = 'breakfast' | 'lunch' | 'dinner'
export type DietaryType = 'veg' | 'non-veg'

export interface FoodCategoryDefinition {
  id: string
  dietaryType: DietaryType
  mealTypes: MealType[]
  nameEn: string
  nameTa: string
  sortOrder: number
}

export interface FoodItem {
  id: string
  nameEn: string
  nameTa: string
  descriptionEn: string
  descriptionTa: string
  categoryId: string
  mealType: MealType
  dietaryType: DietaryType
  image: string
  price: number
  isAvailable: boolean
}

export interface MenuCategory extends BaseEntity {
  name: string
  slug: string
  description: string
  sortOrder: number
  scheduleIds: string[]
  itemCount: number
}

export interface MenuItem extends BaseEntity {
  categoryId: string
  categoryName: string
  name: string
  description: string
  price: number
  scheduledPrice?: number
  prepTimeMinutes: number
  isAvailable: boolean
  dietaryTags: DietaryTag[]
  scheduleIds: string[]
  station: 'hot-kitchen' | 'grill' | 'cold-pantry' | 'beverage-bar'
  sku: string
}
