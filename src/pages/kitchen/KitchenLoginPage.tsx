import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChefHat, KeyRound, Lock, Mail } from 'lucide-react'
import {
  DEMO_KITCHEN_CREDENTIALS,
  isKitchenAuthenticated,
  loginKitchen,
} from '../../kitchen/kitchenAuth'
import { ROUTES } from '../../routes/routePaths'
import { RestaurantBrand } from '../../components/common'
import { Badge, Button, Card, CardContent, FormField, Input } from '../../components/ui'

export function KitchenLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (isKitchenAuthenticated()) {
    return <Navigate to={ROUTES.KITCHEN.DASHBOARD} replace />
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const result = loginKitchen(email, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate(ROUTES.KITCHEN.DASHBOARD, { replace: true })
  }

  const fillDemo = () => {
    setEmail(DEMO_KITCHEN_CREDENTIALS.email)
    setPassword(DEMO_KITCHEN_CREDENTIALS.password)
    setError(null)
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <RestaurantBrand subtitle="Kitchen Display System (KDS)" />
          <Link
            to={ROUTES.PORTAL}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Portal</span>
          </Link>
        </div>

        <Card className="shadow-md">
          <CardContent className="space-y-5 p-6">
            <div className="space-y-1.5">
              <Badge variant="warning" className="gap-1">
                <ChefHat className="h-3.5 w-3.5" />
                <span>Kitchen Staff Authentication</span>
              </Badge>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Sign in to Kitchen Panel
              </h1>
              <p className="text-xs text-slate-500">
                View live incoming orders, manage preparation stages, and coordinate expo pickup.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Kitchen Email" htmlFor="kitchen-email" required>
                <Input
                  id="kitchen-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kitchen@prakashrestaurant.in"
                  leftIcon={<Mail className="h-4 w-4" />}
                  required
                />
              </FormField>

              <FormField label="Password" htmlFor="kitchen-password" required>
                <Input
                  id="kitchen-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  leftIcon={<Lock className="h-4 w-4" />}
                  required
                />
              </FormField>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {error}
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign In to Kitchen Display
              </Button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">Demo Kitchen Credentials</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                  onClick={fillDemo}
                >
                  Fill Demo
                </Button>
              </div>
              <p className="font-mono text-[11px] text-slate-600">
                Email: {DEMO_KITCHEN_CREDENTIALS.email}
                <br />
                Pass: {DEMO_KITCHEN_CREDENTIALS.password}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
