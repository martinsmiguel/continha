import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, List, BarChart3, Settings } from 'lucide-react'
import type { DashboardTab } from '@/stores/navigation-store'

export interface DashboardPage {
  tab: DashboardTab
  label: string
  icon: LucideIcon
}

export const DASHBOARD_PAGES: DashboardPage[] = [
  { tab: 'overview',     label: 'Dashboard',     icon: LayoutDashboard },
  { tab: 'transactions', label: 'Transacoes',    icon: List },
  { tab: 'reports',      label: 'Relatorios',    icon: BarChart3 },
  { tab: 'settings',     label: 'Configuracoes', icon: Settings },
]

export const DASHBOARD_PAGE_MAP = new Map(DASHBOARD_PAGES.map(p => [p.tab, p]))
