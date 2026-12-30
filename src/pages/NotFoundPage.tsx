import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { ROUTES } from '../routes/routePaths'
import { Button, EmptyState } from '../components/ui'

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="Route not found"
          description="The requested page does not exist in this Milestone 1 layout."
          action={
            <Link to={ROUTES.PORTAL}>
              <Button variant="primary">Return to System Portal</Button>
            </Link>
          }
        />
      </div>
    </div>
  )
}
