import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'
import { isCounterAuthenticated } from './counterAuth'

export function CounterProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation()

  if (!isCounterAuthenticated()) {
    return <Navigate to={ROUTES.COUNTER.LOGIN} state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
