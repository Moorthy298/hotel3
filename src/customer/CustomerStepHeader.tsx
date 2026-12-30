import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui'

export interface CustomerStepHeaderProps {
  title: string
  subtitle?: string
  backTo?: string
}

export function CustomerStepHeader({ title, subtitle, backTo }: CustomerStepHeaderProps) {
  const navigate = useNavigate()

  return (
    <div className="flex items-start gap-3">
      {backTo && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(backTo)}
          aria-label="Go back"
          className="mt-0.5 h-8 w-8 px-0 shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}
      <div className="min-w-0">
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  )
}
