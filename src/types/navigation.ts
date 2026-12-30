import type { LucideIcon } from 'lucide-react'
import type { PanelId } from './common'

export interface NavItemConfig {
  id: string
  label: string
  path: string
  icon: LucideIcon
  badgeText?: string
  description?: string
}

export interface PanelMetadata {
  id: PanelId
  name: string
  subtitle: string
  basePath: string
  accentBgClass: string
  accentTextClass: string
  accentBorderClass: string
}
