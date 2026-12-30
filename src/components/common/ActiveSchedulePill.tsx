import { UtensilsCrossed } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { Badge } from '../ui/Badge'

/**
 * Displays the meals manually enabled by Admin.
 */
export function ActiveSchedulePill() {
  const { enabledMeals } = useRestaurantStore()
  const activeNames = [
    enabledMeals.breakfast && 'Breakfast',
    enabledMeals.lunch && 'Lunch',
    enabledMeals.dinner && 'Dinner',
  ].filter(Boolean) as string[]

  if (activeNames.length > 0) {
    return (
      <Badge variant="success" className="gap-1.5 py-1 px-3">
        <UtensilsCrossed className="h-3.5 w-3.5" />
        <span>Active Menus: {activeNames.join(' · ')}</span>
      </Badge>
    )
  }

  return (
    <Badge variant="neutral" className="gap-1.5 py-1 px-3">
      <UtensilsCrossed className="h-3.5 w-3.5" />
      <span>All Meal Menus Disabled</span>
    </Badge>
  )
}
