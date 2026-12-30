import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'
import { isAdminAuthenticated } from './adminAuth'

export function AdminProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation()

  if (!isAdminAuthenticated()) {
    return <Navigate to={ROUTES.ADMIN.LOGIN} state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
