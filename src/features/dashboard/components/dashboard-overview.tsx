'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  Users,
  Calendar,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Receipt,
  Target,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ArrowRightLeft,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ProfileAvatar } from '@/components/profile-avatar'

// ═══════════════════════════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════

export interface Transaction {
  id: string
  type: 'income' | 'expense' | 'transfer'
  description: string
  amount: number
  status: 'confirmed' | 'pending'
  date: string
  dueDate: string | null
  category: string
  payerId: string
  payeeId: string | null
  payer?: { id: string; name: string; avatar: string }
  payee?: { id: string; name: string; avatar: string } | null
}

export interface Member {
  profileId: string
  profile: { id: string; name: string; avatar: string }
  role: string
}

export interface DashboardData {
  summary: {
    totalIncome: number
    totalExpense: number
    balance: number
    transactionCount: number
    pendingIncome: number
    pendingExpense: number
  }
  transactions: Transaction[]
  members: Member[]
}

type PeriodFilter = 'day' | 'week' | 'month' | 'quarter' | 'year'

// ═══════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════

const PERIOD_OPTIONS: { value: PeriodFilter; label: string; days: number }[] = [
  { value: 'day', label: 'Hoje', days: 1 },
  { value: 'week', label: 'Esta semana', days: 7 },
  { value: 'month', label: 'Este mês', days: 30 },
  { value: 'quarter', label: 'Trimestre', days: 90 },
  { value: 'year', label: 'Ano', days: 365 },
]

const CHART_COLORS = {
  income: 'var(--chart-income)',
  expense: 'var(--chart-expense)',
  balance: 'var(--chart-balance)',
  pending: 'var(--chart-pending)',
}

const CATEGORY_COLORS = [
  'var(--chart-category-1)', 'var(--chart-category-2)', 'var(--chart-category-3)', 'var(--chart-category-4)',
  'var(--chart-category-5)', 'var(--chart-category-6)', 'var(--chart-category-7)', 'var(--chart-category-8)',
  'var(--chart-category-9)', 'var(--chart-category-10)', 'var(--chart-category-11)', 'var(--chart-category-12)',
]

// ═══════════════════════════════════════════════════════════════════
// UTILS
// ═══════════════════════════════════════════════════════════════════

function centsToBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatShortCurrency(cents: number): string {
  const value = cents / 100
  if (Math.abs(value) >= 1000000) {
    return `R$ ${(value / 1000000).toFixed(1)}M`
  }
  if (Math.abs(value) >= 1000) {
    return `R$ ${(value / 1000).toFixed(1)}k`
  }
  return `R$ ${value.toFixed(0)}`
}

function isDateInPeriod(dateStr: string, period: PeriodFilter): boolean {
  const date = new Date(dateStr)
  const now = new Date()
  const days = PERIOD_OPTIONS.find(p => p.value === period)?.days || 30
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
  return date >= cutoff
}

function getDaysUntil(dateStr: string): number {
  const due = new Date(dateStr)
  const now = new Date()
  const diff = due.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// ═══════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════

interface KPICardProps {
  title: string
  value: string
  subtitle?: string
  trend?: { value: number; positive: boolean }
  icon: React.ElementType
  color: 'emerald' | 'rose' | 'blue' | 'amber' | 'violet'
  loading?: boolean
}

function KPICard({ title, value, subtitle, trend, icon: Icon, color, loading }: KPICardProps) {
  const colorClasses = {
    emerald: 'bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-600)] border-[var(--palette-emerald-200)]',
    rose: 'bg-[var(--palette-rose-500)]/10 text-[var(--palette-rose-600)] border-[var(--palette-rose-200)]',
    blue: 'bg-[var(--palette-blue-500)]/10 text-[var(--palette-blue-600)] border-[var(--palette-blue-200)]',
    amber: 'bg-[var(--palette-amber-500)]/10 text-[var(--palette-amber-600)] border-[var(--palette-amber-200)]',
    violet: 'bg-[var(--palette-violet-500)]/10 text-[var(--palette-violet-600)] border-[var(--palette-violet-200)]',
  }

  if (loading) {
    return (
      <Card className="border-2 border-border/60">
        <CardContent className="p-6">
          <Skeleton className="h-8 w-8 rounded-lg mb-4" />
          <Skeleton className="h-8 w-24 mb-2" />
          <Skeleton className="h-4 w-32" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn(
      'border-2 transition-all duration-300 hover:shadow-lg cursor-default',
      colorClasses[color].split(' ')[2]
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className={cn('p-3 rounded-xl', colorClasses[color].split(' ')[0])}>
            <Icon className={cn('w-6 h-6', colorClasses[color].split(' ')[1])} />
          </div>
          {trend && (
            <div className={cn(
              'flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full',
              trend.positive ? 'bg-[var(--palette-emerald-100)] text-[var(--palette-emerald-700)]' : 'bg-[var(--palette-rose-100)] text-[var(--palette-rose-700)]'
            )}>
              {trend.positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {trend.value}%
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {value}
          </p>
          <p className="text-sm font-medium text-muted-foreground mt-1">{title}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground/70 mt-1">{subtitle}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

interface PeriodSelectorProps {
  value: PeriodFilter
  onChange: (value: PeriodFilter) => void
}

function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = PERIOD_OPTIONS.find(p => p.value === value)

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 px-4 gap-2 font-medium"
      >
        <Calendar className="w-4 h-4" />
        {selected?.label}
        <ChevronDown className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full mt-2 right-0 z-50 bg-popover border rounded-xl shadow-xl p-2 min-w-[200px]"
            >
              {PERIOD_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    value === option.value
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

interface CashFlowChartProps {
  data: { date: string; income: number; expense: number; balance: number }[]
  loading?: boolean
}

function CashFlowChart({ data, loading }: CashFlowChartProps) {
  if (loading) {
    return (
      <Card className="h-[300px]">
        <CardContent className="p-6">
          <Skeleton className="h-6 w-48 mb-6" />
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[320px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Activity className="w-4 h-4 text-[var(--palette-blue-500)]" />
          Fluxo de Caixa
        </CardTitle>
        <CardDescription>Evolução de entradas e saídas</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.income} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.income} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.expense} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.expense} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
              }}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => formatShortCurrency(value)}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-popover border rounded-lg shadow-lg p-3">
                      <p className="text-sm font-medium mb-2">
                        {label ? new Date(label).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }) : ''}
                      </p>
                      {payload.map((entry: any) => (
                        <div key={entry.name} className="flex items-center gap-2 text-sm">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-muted-foreground">
                            {entry.name === 'income' ? 'Entradas' : 'Saídas'}:
                          </span>
                          <span className="font-medium">{centsToBRL(entry.value)}</span>
                        </div>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="income"
              stroke={CHART_COLORS.income}
              strokeWidth={2}
              fill="url(#incomeGradient)"
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="expense"
              stroke={CHART_COLORS.expense}
              strokeWidth={2}
              fill="url(#expenseGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

interface CategoryChartProps {
  data: { name: string; value: number; color: string }[]
  loading?: boolean
}

function CategoryChart({ data, loading }: CategoryChartProps) {
  if (loading) {
    return (
      <Card className="h-[300px]">
        <CardContent className="p-6">
          <Skeleton className="h-6 w-48 mb-6" />
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[320px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Target className="w-4 h-4 text-[var(--palette-violet-500)]" />
          Por Categoria
        </CardTitle>
        <CardDescription>Distribuição das despesas</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        {data.length > 0 ? (
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={220}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => centsToBRL(value as number)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid var(--chart-grid)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2 overflow-y-auto max-h-[200px]">
              {data.slice(0, 6).map((item, _index) => (
                <div key={item.name} className="flex items-center gap-2 text-sm">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-muted-foreground truncate">{item.name}</span>
                  <span className="ml-auto font-medium tabular-nums">
                    {formatShortCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-[220px] flex items-center justify-center text-muted-foreground">
            Sem dados para exibir
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface AlertCardProps {
  alerts: {
    type: 'warning' | 'success' | 'info'
    title: string
    description: string
    action?: { label: string; onClick: () => void }
  }[]
}

function AlertCards({ alerts }: AlertCardProps) {
  if (alerts.length === 0) return null

  // Configuração de cores inspirada no tema Dracula
  // Garante contraste adequado em ambos os modos
  const alertStyles = {
    warning: {
      border: 'border-l-[var(--alert-warning)]',
      bg: 'bg-[var(--alert-warning)]/10 dark:bg-[var(--alert-warning)]/15',
      iconColor: 'text-[var(--alert-warning)]',
      titleColor: 'text-[var(--alert-warning)]',
    },
    success: {
      border: 'border-l-[var(--alert-success)]',
      bg: 'bg-[var(--alert-success)]/10 dark:bg-[var(--alert-success)]/15',
      iconColor: 'text-[var(--alert-success)]',
      titleColor: 'text-[var(--alert-success)]',
    },
    info: {
      border: 'border-l-[var(--alert-info)]',
      bg: 'bg-[var(--alert-info)]/10 dark:bg-[var(--alert-info)]/15',
      iconColor: 'text-[var(--alert-info)]',
      titleColor: 'text-[var(--alert-info)]',
    },
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {alerts.map((alert, index) => {
        const styles = alertStyles[alert.type]
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={cn(
              'border-l-4 backdrop-blur-sm',
              styles.border,
              styles.bg
            )}>
              <CardContent className="p-4 flex items-start gap-3">
                {alert.type === 'warning' && (
                  <AlertTriangle className={cn('w-5 h-5 shrink-0 mt-0.5', styles.iconColor)} />
                )}
                {alert.type === 'success' && (
                  <CheckCircle2 className={cn('w-5 h-5 shrink-0 mt-0.5', styles.iconColor)} />
                )}
                {alert.type === 'info' && (
                  <Zap className={cn('w-5 h-5 shrink-0 mt-0.5', styles.iconColor)} />
                )}
                <div className="flex-1 min-w-0">
                  <p className={cn('font-semibold text-sm', styles.titleColor)}>
                    {alert.title}
                  </p>
                  <p className="text-sm text-foreground/80 dark:text-foreground/70 mt-1 leading-relaxed">
                    {alert.description}
                  </p>
                  {alert.action && (
                    <Button
                      variant="link"
                      size="sm"
                      className={cn('h-auto p-0 mt-2 text-xs font-medium', styles.titleColor)}
                      onClick={alert.action.onClick}
                    >
                      {alert.action.label}
                      <ArrowUpRight className="w-3 h-3 ml-1" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}

interface RecentTransactionsProps {
  transactions: Transaction[]
  loading?: boolean
  onViewAll?: () => void
}

function RecentTransactions({ transactions, loading, onViewAll }: RecentTransactionsProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  const recent = transactions.slice(0, 5)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[var(--palette-slate-500)]" />
            Transações Recentes
          </CardTitle>
          <CardDescription>Últimas movimentações do grupo</CardDescription>
        </div>
        {onViewAll && (
          <Button variant="ghost" size="sm" onClick={onViewAll}>
            Ver todas
          </Button>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="space-y-2">
          {recent.map((transaction, index) => {
            const isIncome = transaction.type === 'income'
            const isExpense = transaction.type === 'expense'
            const Icon = isIncome ? TrendingUp : isExpense ? TrendingDown : ArrowRightLeft
            const colorClass = isIncome ? 'text-[var(--palette-emerald-600)]' : isExpense ? 'text-[var(--palette-rose-600)]' : 'text-[var(--palette-blue-600)]'
            const bgClass = isIncome ? 'bg-[var(--palette-emerald-50)]' : isExpense ? 'bg-[var(--palette-rose-50)]' : 'bg-[var(--palette-blue-50)]'

            return (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
              >
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center shrink-0', bgClass)}>
                  <Icon className={cn('w-5 h-5', colorClass)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{transaction.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {transaction.payer?.name}
                    {transaction.payee && ` → ${transaction.payee.name}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className={cn('text-sm font-semibold', colorClass)}>
                    {isIncome ? '+' : isExpense ? '-' : ''}{centsToBRL(transaction.amount)}
                  </p>
                  <Badge
                    variant={transaction.status === 'confirmed' ? 'default' : 'secondary'}
                    className={cn(
                      'text-[10px] px-1.5 py-0',
                      transaction.status === 'confirmed'
                        ? 'bg-[var(--palette-emerald-100)] text-[var(--palette-emerald-700)] hover:bg-[var(--palette-emerald-100)]'
                        : 'bg-[var(--palette-amber-100)] text-[var(--palette-amber-700)] hover:bg-[var(--palette-amber-100)]'
                    )}
                  >
                    {transaction.status === 'confirmed' ? 'Pago' : 'Pendente'}
                  </Badge>
                </div>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

interface MemberBalanceProps {
  members: Member[]
  transactions: Transaction[]
  loading?: boolean
}

function MemberBalance({ members, transactions, loading }: MemberBalanceProps) {
  const memberStats = useMemo(() => {
    return members.map((member) => {
      const paid = transactions
        .filter(t => t.payerId === member.profileId && t.status === 'confirmed')
        .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0)
      const received = transactions
        .filter(t => t.payeeId === member.profileId && t.status === 'confirmed')
        .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : 0), 0)
      const pending = transactions
        .filter(t => t.payerId === member.profileId && t.status === 'pending')
        .reduce((sum, t) => sum + t.amount, 0)

      return {
        ...member,
        paid,
        received,
        pending,
        balance: received - paid,
      }
    })
  }, [members, transactions])

  if (loading) {
    return (
      <Card className="h-[320px]">
        <CardContent className="p-6">
          <Skeleton className="h-6 w-48 mb-6" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[320px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Users className="w-4 h-4 text-[var(--palette-indigo-500)]" />
          Por Membro
        </CardTitle>
        <CardDescription>Contribuição e saldo de cada um</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="space-y-3 overflow-y-auto max-h-[230px] pr-2">
          {memberStats.map((member) => (
            <div key={member.profileId} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
              <ProfileAvatar avatarKey={member.profile.avatar} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{member.profile.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Pago: {centsToBRL(member.paid)}</span>
                  {member.pending > 0 && (
                    <span className="text-[var(--palette-amber-600)]">• Pend: {centsToBRL(member.pending)}</span>
                  )}
                </div>
              </div>
              <div className={cn(
                'text-right',
                member.balance >= 0 ? 'text-[var(--palette-emerald-600)]' : 'text-[var(--palette-rose-600)]'
              )}>
                <p className="text-sm font-semibold tabular-nums">
                  {member.balance >= 0 ? '+' : ''}{centsToBRL(Math.abs(member.balance))}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {member.balance >= 0 ? 'a receber' : 'a pagar'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ═══════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════

interface DashboardOverviewProps {
  data: DashboardData | null
  loading?: boolean
  onViewAllTransactions?: () => void
}

export function DashboardOverview({ data, loading, onViewAllTransactions }: DashboardOverviewProps) {
  const [period, setPeriod] = useState<PeriodFilter>('month')

  // Filter transactions by period
  const filteredTransactions = useMemo(() => {
    if (!data?.transactions) return []
    return data.transactions.filter(t => isDateInPeriod(t.date, period))
  }, [data?.transactions, period])

  // Calculate KPIs
  const kpis = useMemo(() => {
    if (!data) return null

    const confirmedIncome = filteredTransactions
      .filter(t => t.type === 'income' && t.status === 'confirmed')
      .reduce((sum, t) => sum + t.amount, 0)
    const confirmedExpense = filteredTransactions
      .filter(t => t.type === 'expense' && t.status === 'confirmed')
      .reduce((sum, t) => sum + t.amount, 0)
    const pendingIncome = filteredTransactions
      .filter(t => t.type === 'income' && t.status === 'pending')
      .reduce((sum, t) => sum + t.amount, 0)
    const pendingExpense = filteredTransactions
      .filter(t => t.type === 'expense' && t.status === 'pending')
      .reduce((sum, t) => sum + t.amount, 0)

    const totalBalance = data.summary.balance
    const totalPending = pendingIncome + pendingExpense

    return {
      balance: totalBalance,
      income: confirmedIncome,
      expense: confirmedExpense,
      pendingCount: filteredTransactions.filter(t => t.status === 'pending').length,
      pendingAmount: totalPending,
    }
  }, [data, filteredTransactions])

  // Prepare chart data - daily aggregation
  const cashFlowData = useMemo(() => {
    const days = PERIOD_OPTIONS.find(p => p.value === period)?.days || 30
    const dates: string[] = []
    const now = new Date()

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      dates.push(date.toISOString().split('T')[0])
    }

    return dates.map(date => {
      const dayTransactions = filteredTransactions.filter(t => t.date === date)
      return {
        date,
        income: dayTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0),
        expense: dayTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0),
        balance: dayTransactions.reduce((sum, t) => {
          if (t.type === 'income') return sum + t.amount
          if (t.type === 'expense') return sum - t.amount
          return sum
        }, 0),
      }
    })
  }, [filteredTransactions, period])

  // Category breakdown
  const categoryData = useMemo(() => {
    const expenses = filteredTransactions.filter(t => t.type === 'expense')
    const byCategory = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    return Object.entries(byCategory)
      .map(([name, value], index) => ({
        name,
        value,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)
  }, [filteredTransactions])

  // Generate alerts
  const alerts = useMemo(() => {
    const list: AlertCardProps['alerts'] = []

    if (!data) return list

    // Pending transactions
    const pendingCount = data.transactions.filter(t => t.status === 'pending').length
    if (pendingCount > 0) {
      list.push({
        type: 'info',
        title: `${pendingCount} transações pendentes`,
        description: 'Existem transações aguardando confirmação de pagamento.',
      })
    }

    // Due dates
    const dueSoon = data.transactions.filter(t => {
      if (!t.dueDate || t.status === 'confirmed') return false
      const days = getDaysUntil(t.dueDate)
      return days >= 0 && days <= 7
    })

    if (dueSoon.length > 0) {
      list.push({
        type: 'warning',
        title: `${dueSoon.length} contas vencendo em breve`,
        description: 'Há compromissos financeiros próximos do vencimento.',
        action: { label: 'Ver contas', onClick: () => {} },
      })
    }

    // Balance insight
    const expenseRatio = kpis && kpis.income > 0 ? kpis.expense / kpis.income : 0
    if (expenseRatio > 0.9) {
      list.push({
        type: 'warning',
        title: 'Gastos próximos das receitas',
        description: 'Suas despesas estão consumindo mais de 90% das entradas.',
      })
    }

    return list
  }, [data, kpis])

  if (!data && !loading) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Nenhum dado disponível</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Financeiro</h1>
          <p className="text-muted-foreground">
            Acompanhe a saúde financeira do seu grupo
          </p>
        </div>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Saldo Disponível"
          value={kpis ? centsToBRL(kpis.balance) : 'R$ 0,00'}
          subtitle="Total em conta"
          icon={Wallet}
          color="blue"
          loading={loading}
        />
        <KPICard
          title="Entradas"
          value={kpis ? centsToBRL(kpis.income) : 'R$ 0,00'}
          subtitle={period === 'month' ? 'Este mês' : 'No período'}
          icon={TrendingUp}
          color="emerald"
          loading={loading}
        />
        <KPICard
          title="Saídas"
          value={kpis ? centsToBRL(kpis.expense) : 'R$ 0,00'}
          subtitle={period === 'month' ? 'Este mês' : 'No período'}
          icon={TrendingDown}
          color="rose"
          loading={loading}
        />
        <KPICard
          title="Pendentes"
          value={kpis ? `${kpis.pendingCount}` : '0'}
          subtitle={kpis ? `R$ ${(kpis.pendingAmount / 100).toFixed(2)} a confirmar` : 'Nenhum'}
          icon={Clock}
          color="amber"
          loading={loading}
        />
      </div>

      {/* Alerts */}
      <AlertCards alerts={alerts} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CashFlowChart data={cashFlowData} loading={loading} />
        <CategoryChart data={categoryData} loading={loading} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={data?.transactions || []}
            loading={loading}
            onViewAll={onViewAllTransactions}
          />
        </div>
        <MemberBalance
          members={data?.members || []}
          transactions={data?.transactions || []}
          loading={loading}
        />
      </div>
    </div>
  )
}
