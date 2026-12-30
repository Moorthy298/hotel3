import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { restaurantConfig } from '../config/restaurantConfig'
import type { CustomerOrderRecord, DietaryType, MealType } from '../types'
import { calculateCartSummary } from '../utils/cart'
import { createCustomerOrder, getLatestCustomerOrder } from '../utils/orderStore'
import { CustomerSessionContext, type DraftCartEntry } from './customerContext'

const STORAGE_KEYS = {
  LANGUAGE: 'temple_city_customer_language',
  TABLE: 'temple_city_customer_table',
  CART: 'temple_city_customer_cart',
  CATEGORY: 'temple_city_customer_category',
  MEAL: 'temple_city_customer_meal',
} as const

function normalizeTableParam(raw: string | null): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  const digitsMatch = trimmed.match(/(\d{1,2})/)
  if (digitsMatch) {
    const num = Number(digitsMatch[1])
    if (num >= 1 && num <= restaurantConfig.tablesConfig.totalTables) {
      return `Table ${String(num).padStart(2, '0')}`
    }
  }
  return trimmed
}

function readSessionStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSessionStorage(key: string, value: string | null) {
  try {
    if (value === null) {
      window.sessionStorage.removeItem(key)
    } else {
      window.sessionStorage.setItem(key, value)
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function readStoredCart(): DraftCartEntry[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEYS.CART)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [searchParams] = useSearchParams()
  const rawTableParam = searchParams.get(restaurantConfig.customerPortal.externalTableQueryParam)
  const urlTable = normalizeTableParam(rawTableParam)

  const [selectedLanguageCode, setSelectedLanguageCodeState] = useState<string>(() => {
    const saved = readSessionStorage(STORAGE_KEYS.LANGUAGE)
    return saved || restaurantConfig.customerPortal.defaultLanguageCode
  })

  const [manualTable, setManualTable] = useState<{
    forUrl: string | null
    value: string | null
  } | null>(() => {
    if (urlTable) return null
    const savedTable = readSessionStorage(STORAGE_KEYS.TABLE)
    return savedTable ? { forUrl: null, value: savedTable } : null
  })

  const [selectedMealType, setSelectedMealTypeState] = useState<MealType | null>(() => {
    const saved = readSessionStorage(STORAGE_KEYS.MEAL)
    if (saved === 'breakfast' || saved === 'lunch' || saved === 'dinner') {
      return saved
    }
    return null
  })

  const [selectedDietaryCategory, setSelectedDietaryCategoryState] = useState<DietaryType>(() => {
    const saved = readSessionStorage(STORAGE_KEYS.CATEGORY)
    return saved === 'non-veg' ? 'non-veg' : 'veg'
  })

  const [cartItems, setCartItems] = useState<DraftCartEntry[]>(() => readStoredCart())
  const [latestOrder, setLatestOrder] = useState<CustomerOrderRecord | null>(() =>
    getLatestCustomerOrder(),
  )

  const updateCart = useCallback(
    (updater: (prev: DraftCartEntry[]) => DraftCartEntry[]) => {
      setCartItems((prev) => {
        const next = updater(prev)
        writeSessionStorage(STORAGE_KEYS.CART, JSON.stringify(next))
        return next
      })
    },
    [],
  )

  const setSelectedLanguageCode = useCallback((code: string) => {
    setSelectedLanguageCodeState(code)
    writeSessionStorage(STORAGE_KEYS.LANGUAGE, code)
  }, [])

  const setSelectedMealType = useCallback((meal: MealType | null) => {
    setSelectedMealTypeState(meal)
    writeSessionStorage(STORAGE_KEYS.MEAL, meal)
  }, [])

  const setSelectedDietaryCategory = useCallback((category: DietaryType) => {
    setSelectedDietaryCategoryState(category)
    writeSessionStorage(STORAGE_KEYS.CATEGORY, category)
  }, [])

  const hasManualOverride = manualTable !== null && manualTable.forUrl === urlTable
  const tableDetectedFromUrl = !hasManualOverride && Boolean(urlTable)
  const selectedTableNumber = hasManualOverride ? manualTable.value : urlTable

  const handleManualTableSelect = useCallback(
    (tableNumber: string | null) => {
      setManualTable({ forUrl: urlTable, value: tableNumber })
      writeSessionStorage(STORAGE_KEYS.TABLE, tableNumber)
    },
    [urlTable],
  )

  const addDraftItem = useCallback(
    (item: Omit<DraftCartEntry, 'quantity'>, quantity = 1) => {
      const safeQty = Math.max(1, Math.floor(quantity))
      updateCart((prev) => {
        const existing = prev.find((entry) => entry.menuItemId === item.menuItemId)
        if (existing) {
          return prev.map((entry) =>
            entry.menuItemId === item.menuItemId
              ? { ...entry, quantity: entry.quantity + safeQty }
              : entry,
          )
        }
        return [...prev, { ...item, quantity: safeQty }]
      })
    },
    [updateCart],
  )

  const setCartItemQuantity = useCallback(
    (item: Omit<DraftCartEntry, 'quantity'>, quantity: number) => {
      const safeQty = Math.max(0, Math.floor(quantity))
      updateCart((prev) => {
        if (safeQty === 0) {
          return prev.filter((entry) => entry.menuItemId !== item.menuItemId)
        }
        const existing = prev.find((entry) => entry.menuItemId === item.menuItemId)
        if (existing) {
          return prev.map((entry) =>
            entry.menuItemId === item.menuItemId ? { ...entry, quantity: safeQty } : entry,
          )
        }
        return [...prev, { ...item, quantity: safeQty }]
      })
    },
    [updateCart],
  )

  const updateDraftQuantity = useCallback(
    (menuItemId: string, delta: number) => {
      updateCart((prev) =>
        prev
          .map((entry) =>
            entry.menuItemId === menuItemId
              ? { ...entry, quantity: entry.quantity + delta }
              : entry,
          )
          .filter((entry) => entry.quantity > 0),
      )
    },
    [updateCart],
  )

  const removeDraftItem = useCallback(
    (menuItemId: string) => {
      updateCart((prev) => prev.filter((entry) => entry.menuItemId !== menuItemId))
    },
    [updateCart],
  )

  const clearDraftCart = useCallback(() => {
    updateCart(() => [])
  }, [updateCart])

  const placeCustomerOrder = useCallback(
    (mealType: MealType | 'closed', submissionToken?: string): CustomerOrderRecord | null => {
      if (!selectedTableNumber || cartItems.length === 0) {
        return null
      }
      const order = createCustomerOrder({
        tableNumber: selectedTableNumber,
        selectedLanguage: selectedLanguageCode,
        mealType,
        items: cartItems.map((item) => ({
          menuItemId: item.menuItemId,
          nameEn: item.name,
          nameTa: item.nameTa ?? item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        submissionToken,
      })

      setLatestOrder(order)
      updateCart(() => [])
      return order
    },
    [cartItems, selectedLanguageCode, selectedTableNumber, updateCart],
  )

  const cartSummary = useMemo(() => calculateCartSummary(cartItems), [cartItems])

  const value = useMemo(
    () => ({
      selectedLanguageCode,
      setSelectedLanguageCode,
      selectedTableNumber,
      tableDetectedFromUrl,
      setSelectedTableNumber: handleManualTableSelect,
      selectedMealType,
      setSelectedMealType,
      selectedDietaryCategory,
      setSelectedDietaryCategory,
      cartItems,
      addDraftItem,
      setCartItemQuantity,
      updateDraftQuantity,
      removeDraftItem,
      clearDraftCart,
      cartSummary,
      cartCount: cartSummary.totalItems,
      latestOrder,
      placeCustomerOrder,
    }),
    [
      selectedLanguageCode,
      setSelectedLanguageCode,
      selectedTableNumber,
      tableDetectedFromUrl,
      handleManualTableSelect,
      selectedMealType,
      setSelectedMealType,
      selectedDietaryCategory,
      setSelectedDietaryCategory,
      cartItems,
      addDraftItem,
      setCartItemQuantity,
      updateDraftQuantity,
      removeDraftItem,
      clearDraftCart,
      cartSummary,
      latestOrder,
      placeCustomerOrder,
    ],
  )

  return (
    <CustomerSessionContext.Provider value={value}>{children}</CustomerSessionContext.Provider>
  )
}
