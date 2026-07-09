'use client'

import { useState } from 'react'
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Filter, FileDown, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ReportsTabProps } from '../types'
import { ExportDialog } from './export-dialog'

const PERIOD_OPTIONS = [
  { value: 3, label: '3 meses' },
  { value: 6, label: '6 meses' },
  { value: 12, label: '12 meses' },
  { value: 0, label: 'Todo periodo' },
] as const

function SummaryCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-32" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function generateCSV(report: ReportsTabProps['report'], centsToBRL: (c: number) => string): string {
  const rows: string[] = ['Separador: ,']

  rows.push('RESUMO')
  rows.push(`Total Receitas,${centsToBRL(report.summary.totalIncome)}`)
  rows.push(`Total Despesas,${centsToBRL(report.summary.totalExpense)}`)
  rows.push(`Saldo,${centsToBRL(report.summary.balance)}`)
  rows.push('')

  rows.push('LIQUIDEZ')
  rows.push(`Saldo disponivel,${centsToBRL(report.liquidity.available_balance)}`)
  rows.push(`Compromissos futuros,${centsToBRL(report.liquidity.future_commitments)}`)
  rows.push(`Liquidez real,${centsToBRL(report.liquidity.real_liquidity)}`)
  rows.push('')

  rows.push('EVOLUCAO MENSAL')
  rows.push('Mes,Receitas,Despesas,Saldo')
  for (const m of report.monthlyBreakdown) {
    rows.push(`${m.month},${centsToBRL(m.income)},${centsToBRL(m.expense)},${centsToBRL(m.balance)}`)
  }
  rows.push('')

  rows.push('CATEGORIAS')
  rows.push('Categoria,Receitas,Despesas,Total')
  for (const c of report.categoryBreakdown) {
    rows.push(`${c.category},${centsToBRL(c.income)},${centsToBRL(c.expense)},${centsToBRL(c.total)}`)
  }

  return rows.join('\n')
}

export function downloadCSV(report: ReportsTabProps['report'], centsToBRL: (c: number) => string) {
  const csv = generateCSV(report, centsToBRL)
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `relatorio_financeiro_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function PeriodSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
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
      </Button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-2 right-0 z-50 bg-popover border rounded-xl shadow-xl p-2 min-w-[160px]">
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
          </div>
        </>
      )}
    </div>
  )
}

function MemberSelector({ members, value, onChange }: { members: { profileId: string; profile: { id: string; name: string } }[]; value: string; onChange: (v: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = value === 'all' ? 'Todos' : members.find(m => m.profileId === value)?.profile.name || 'Todos'

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 px-4 gap-2 font-medium"
      >
        <span className="w-4 h-4 rounded-full bg-muted-foreground/20 flex items-center justify-center text-[10px] font-bold">M</span>
        {selected}
      </Button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-2 right-0 z-50 bg-popover border rounded-xl shadow-xl p-2 min-w-[160px]">
            <button
              onClick={() => { onChange('all'); setIsOpen(false) }}
              className={cn(
                'w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                value === 'all' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'
              )}
            >
              Todos
            </button>
            {members.map((m) => (
              <button
                key={m.profileId}
                onClick={() => { onChange(m.profileId); setIsOpen(false) }}
                className={cn(
                  'w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  value === m.profileId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'
                )}
              >
                {m.profile.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function ReportsTab({ report, centsToBRL, loading, months = 6, onMonthsChange, members = [], memberId = 'all', onMemberChange }: ReportsTabProps) {
  const [exportOpen, setExportOpen] = useState(false)

  const monthlyChartData = report.monthlyBreakdown.map(m => ({
    ...m,
    month: new Date(m.month + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Relatorios</h2>
          <p className="text-sm text-muted-foreground">Visao geral do periodo selecionado</p>
        </div>
        <div className="flex items-center gap-2">
          {onMonthsChange && <PeriodSelector value={months} onChange={onMonthsChange} />}
          {onMemberChange && members.length > 0 && (
            <MemberSelector members={members} value={memberId} onChange={onMemberChange} />
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExportOpen(true)}
            className="gap-2"
          >
            <FileDown className="w-4 h-4" />
            Exportar
          </Button>
        </div>
      </div>

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        report={report}
        months={months}
        memberId={memberId}
        members={members}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-[var(--palette-emerald-500)]/10">
                    <TrendingUp className="w-5 h-5 text-[var(--palette-emerald-500)]" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Receitas</p>
                    <p className="text-2xl font-bold text-[var(--palette-emerald-600)]">{centsToBRL(report.summary.totalIncome)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-[var(--palette-rose-500)]/10">
                    <TrendingDown className="w-5 h-5 text-[var(--palette-rose-500)]" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Despesas</p>
                    <p className="text-2xl font-bold text-[var(--palette-rose-600)]">{centsToBRL(report.summary.totalExpense)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-[var(--palette-blue-500)]/10">
                    <DollarSign className="w-5 h-5 text-[var(--palette-blue-500)]" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Liquidez Real</p>
                    <p className={`text-2xl font-bold ${report.liquidity.real_liquidity >= 0 ? 'text-[var(--palette-emerald-600)]' : 'text-[var(--palette-rose-600)]'}`}>
                      {centsToBRL(report.liquidity.real_liquidity)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--palette-violet-500)]" />
            Evolucao Mensal
          </CardTitle>
          <CardDescription>Receitas vs Despesas {months > 0 ? `nos ultimos ${months} meses` : 'em todo periodo'}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[300px] w-full" />
          ) : monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(v) => {
                  const val = v / 100
                  if (Math.abs(val) >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`
                  if (Math.abs(val) >= 1000) return `R$ ${(val / 1000).toFixed(1)}k`
                  return `R$ ${val.toFixed(0)}`
                }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-popover border rounded-lg shadow-lg p-3">
                          <p className="text-sm font-medium mb-2">{label}</p>
                          {(payload as any[]).map((entry: any) => (
                            <div key={entry.name} className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-muted-foreground">{entry.name === 'income' ? 'Receitas' : 'Despesas'}:</span>
                              <span className="font-medium">{centsToBRL(entry.value)}</span>
                            </div>
                          ))}
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="income" name="income" fill="var(--chart-income)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="expense" fill="var(--chart-expense)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Sem dados mensais para exibir
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--palette-blue-500)]" />
            Evolucao do Saldo
          </CardTitle>
          <CardDescription>Saldo acumulado ao longo do periodo</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[250px] w-full" />
          ) : monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={monthlyChartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-balance)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--chart-balance)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(v) => {
                  const val = v / 100
                  if (Math.abs(val) >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`
                  if (Math.abs(val) >= 1000) return `R$ ${(val / 1000).toFixed(1)}k`
                  return `R$ ${val.toFixed(0)}`
                }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-popover border rounded-lg shadow-lg p-3">
                          <p className="text-sm font-medium mb-2">{label}</p>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-[var(--palette-blue-500)]" />
                            <span className="text-muted-foreground">Saldo:</span>
                            <span className="font-medium">{centsToBRL(payload[0].value as number)}</span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Area type="monotone" dataKey="balance" stroke="var(--chart-balance)" strokeWidth={2} fill="url(#balanceGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              Sem dados de saldo para exibir
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[var(--palette-blue-500)]" />
              Analise de Liquidez
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-px w-full" />
                <Skeleton className="h-14 w-full rounded-lg" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                  <span className="text-sm">Saldo disponivel</span>
                  <span className="font-semibold">{centsToBRL(report.liquidity.available_balance)}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                  <span className="text-sm">Compromissos futuros</span>
                  <span className="font-semibold text-[var(--palette-rose-600)]">{centsToBRL(report.liquidity.future_commitments)}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                  <span className="text-sm font-medium">Liquidez real</span>
                  <span className={`font-bold text-lg ${report.liquidity.real_liquidity >= 0 ? 'text-[var(--palette-emerald-600)]' : 'text-[var(--palette-rose-600)]'}`}>
                    {centsToBRL(report.liquidity.real_liquidity)}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--palette-violet-500)]" />
              Categorias
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i}>
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-2 w-full rounded-full" />
                  </div>
                ))}
              </div>
            ) : report.categoryBreakdown.length > 0 ? (
              <div className="space-y-3">
                {report.categoryBreakdown.slice(0, 8).map((cat, idx) => {
                  const CATEGORY_COLORS = ['var(--chart-category-1)', 'var(--chart-category-2)', 'var(--chart-category-3)', 'var(--chart-category-4)', 'var(--chart-category-5)', 'var(--chart-category-6)', 'var(--chart-category-7)', 'var(--chart-category-8)']
                  const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                  const total = cat.income + cat.expense
                  const maxTotal = Math.max(...report.categoryBreakdown.map(c => c.income + c.expense))
                  const width = maxTotal > 0 ? (total / maxTotal) * 100 : 0
                  return (
                    <div key={cat.category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{cat.category}</span>
                        <span className="font-medium">
                          Receita: {centsToBRL(cat.income)} / Despesa: {centsToBRL(cat.expense)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${width}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Sem dados de categorias
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
