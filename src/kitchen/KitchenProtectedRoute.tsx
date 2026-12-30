import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'
import { isKitchenAuthenticated } from './kitchenAuth'

export function KitchenProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation()

  if (!isKitchenAuthenticated()) {
    return <Navigate to={ROUTES.KITCHEN.LOGIN} state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
