import { useEffect, useState } from 'react'
import {
  loadRestaurantStore,
  STORE_UPDATED_EVENT,
  type RestaurantStoreState,
} from '../utils/restaurantStore'

export function useRestaurantStore(): RestaurantStoreState {
  const [store, setStore] = useState<RestaurantStoreState>(() => loadRestaurantStore())

  useEffect(() => {
    const handleUpdate = () => setStore(loadRestaurantStore())
    window.addEventListener(STORE_UPDATED_EVENT, handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener(STORE_UPDATED_EVENT, handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  return store
}
