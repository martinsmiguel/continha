'use client'

import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  List,
  Plus,
  BarChart3,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNavigationStore, type DashboardTab } from '@/stores/navigation-store'

interface NavItem {
  icon: React.ElementType
  label: string
  isCenter?: boolean
  isNewTransaction?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: List, label: 'Transações' },
  { icon: Plus, label: 'Nova', isCenter: true, isNewTransaction: true },
  { icon: BarChart3, label: 'Relatórios' },
  { icon: Users, label: 'Config' },
]

export function MobileNavBar() {
  const { dashboardTab, setDashboardTab } = useNavigationStore()

  const handleNav = (item: NavItem) => {
    if (item.isNewTransaction) {
      // Will be handled by the parent - for now navigate to transactions
      setDashboardTab('transactions')
      return
    }
    const tabMap: Record<string, DashboardTab> = {
      'Dashboard': 'overview',
      'Transações': 'transactions',
      'Relatórios': 'reports',
      'Config': 'settings',
    }
    const tab = tabMap[item.label]
    if (tab) setDashboardTab(tab)
  }

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50 md:hidden',
        'border-t border-border/50',
        'bg-background/80 backdrop-blur-xl backdrop-saturate-150',
        'pb-[env(safe-area-inset-bottom)]',
      )}
    >
      <div className="flex items-center justify-around px-2 pt-1.5 pb-1.5">
        {NAV_ITEMS.map((item) => {
          const { icon: Icon, label, isCenter } = item
          const tabMap: Record<string, DashboardTab> = {
            'Dashboard': 'overview',
            'Transações': 'transactions',
            'Relatórios': 'reports',
            'Config': 'settings',
          }
          const tab = tabMap[item.label]
          const isActive = tab ? dashboardTab === tab : false

          if (isCenter) {
            return (
              <button
                key={label}
                onClick={() => handleNav(item)}
                className={cn(
                  'relative flex items-center justify-center',
                  '-mt-5',
                )}
                aria-label={label}
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center shadow-lg',
                    'bg-[var(--palette-emerald-500)] text-white',
                    'hover:bg-[var(--palette-emerald-400)] active:bg-[var(--palette-emerald-600)]',
                    'transition-colors duration-200',
                  )}
                >
                  <Plus className="w-6 h-6" strokeWidth={2.5} />
                </motion.div>
              </button>
            )
          }

          return (
            <button
              key={label}
              onClick={() => handleNav(item)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 min-w-[56px]',
                'transition-colors duration-200',
              )}
              aria-label={label}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--palette-emerald-500)]"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <motion.div
                whileTap={{ scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-colors duration-200',
                    isActive ? 'text-[var(--palette-emerald-500)]' : 'text-muted-foreground',
                  )}
                />
              </motion.div>
              <span
                className={cn(
                  'text-[10px] leading-tight font-medium transition-colors duration-200',
                  isActive ? 'text-[var(--palette-emerald-500)]' : 'text-muted-foreground',
                )}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
