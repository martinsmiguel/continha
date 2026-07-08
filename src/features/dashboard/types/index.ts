import type { DashboardTab } from '@/stores/navigation-store'
import type { DashboardPage } from '../dashboard.config'

export type { DashboardTab }
export type { DashboardPage }

export interface DashboardLayoutProps {
  collapsed: boolean
  onToggleCollapse: () => void
  title: string
  pages: DashboardPage[]
  currentTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  onBack: () => void
  headerSlot?: React.ReactNode
  footer?: React.ReactNode
  profile?: { id: string; name: string; avatar: string } | null
  children: React.ReactNode
}

export interface MemberInfo {
  profileId: string
  profile: { id: string; name: string; avatar: string }
  role: string
}

export interface ReportsTabProps {
  report: {
    summary: { totalIncome: number; totalExpense: number; balance: number; transactionCount: number }
    liquidity: { available_balance: number; future_commitments: number; real_liquidity: number }
    categoryBreakdown: { category: string; income: number; expense: number; total: number }[]
    monthlyBreakdown: { month: string; income: number; expense: number; balance: number }[]
  }
  centsToBRL: (cents: number) => string
  loading?: boolean
  months?: number
  onMonthsChange?: (months: number) => void
  members?: MemberInfo[]
  memberId?: string
  onMemberChange?: (memberId: string) => void
}
