import { useContext } from 'react'
import { CustomerSessionContext } from './customerContext'

export function useCustomerSession() {
  const ctx = useContext(CustomerSessionContext)
  if (!ctx) {
    throw new Error('useCustomerSession must be used inside CustomerProvider')
  }
  return ctx
}
