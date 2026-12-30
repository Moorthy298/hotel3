import { useEffect, useState } from 'react'
import type { CustomerOrderRecord } from '../types'
import { getStoredCustomerOrders, ORDERS_UPDATED_EVENT } from '../utils/orderStore'

export function useStoredOrders(): CustomerOrderRecord[] {
  const [orders, setOrders] = useState<CustomerOrderRecord[]>(() => getStoredCustomerOrders())

  useEffect(() => {
    const sync = () => setOrders(getStoredCustomerOrders())
    window.addEventListener(ORDERS_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(ORDERS_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return orders
}
