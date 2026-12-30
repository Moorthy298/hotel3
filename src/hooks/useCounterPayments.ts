import { useEffect, useState } from 'react'
import type { CounterPaymentTransaction } from '../types'
import {
  getStoredCounterPayments,
  PAYMENTS_UPDATED_EVENT,
} from '../utils/paymentStore'

export function useCounterPayments(): CounterPaymentTransaction[] {
  const [payments, setPayments] = useState<CounterPaymentTransaction[]>(() =>
    getStoredCounterPayments(),
  )

  useEffect(() => {
    const sync = () => setPayments(getStoredCounterPayments())
    window.addEventListener(PAYMENTS_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(PAYMENTS_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return payments
}
