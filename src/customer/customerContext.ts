import { createContext } from 'react'
import type { CustomerOrderRecord, DietaryType, MealType } from '../types'
import type { CartSummaryTotals } from '../utils/cart'

export interface DraftCartEntry {
  menuItemId: string
  name: string
  nameTa?: string
  unitPrice: number
  quantity: number
  dietaryType?: DietaryType
  image?: string
  notes?: string
}

export interface CustomerSessionContextValue {
  selectedLanguageCode: string
  setSelectedLanguageCode: (code: string) => void
  selectedTableNumber: string | null
  tableDetectedFromUrl: boolean
  setSelectedTableNumber: (tableNumber: string | null) => void
  selectedMealType: MealType | null
  setSelectedMealType: (meal: MealType | null) => void
  selectedDietaryCategory: DietaryType
  setSelectedDietaryCategory: (category: DietaryType) => void
  cartItems: DraftCartEntry[]
  addDraftItem: (item: Omit<DraftCartEntry, 'quantity'>, quantity?: number) => void
  setCartItemQuantity: (item: Omit<DraftCartEntry, 'quantity'>, quantity: number) => void
  updateDraftQuantity: (menuItemId: string, delta: number) => void
  removeDraftItem: (menuItemId: string) => void
  clearDraftCart: () => void
  cartSummary: CartSummaryTotals
  cartCount: number
  latestOrder: CustomerOrderRecord | null
  placeCustomerOrder: (
    mealType: MealType | 'closed',
    submissionToken?: string,
  ) => CustomerOrderRecord | null
}

export const CustomerSessionContext = createContext<CustomerSessionContextValue | null>(null)
