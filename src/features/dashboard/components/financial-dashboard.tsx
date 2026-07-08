import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigationStore } from '@/stores/navigation-store'
import { TransactionImport, TransactionList } from '@/features/transaction'
import { TransactionSheet } from '@/components/transaction-sheet'
import { CommandPalette } from '@/components/command-palette'
import { useCommandPalette } from '@/hooks/use-command-palette'
import { DashboardLayout, ReportsTab, DASHBOARD_PAGES } from '@/features/dashboard'
import { DashboardOverview } from '../components/dashboard-overview'
import { QuadroSettings, SharePopover } from '@/features/quadro'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { NotificationBell } from '@/components/notification-bell'
import { centsToBRL } from '@/lib/transaction-engine'
import { AVATAR_KEYS } from '@/components/profile-avatar'
import { useQuadroById } from '@/hooks/use-quadro'
import { useQuadroActions } from '@/hooks/use-quadro'
import { useSelectedProfile } from '@/hooks/use-profile'
import { useTransactionStore } from '@/stores/transaction-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { useAvatarKeyStore } from '@/stores/avatar-key-store'
import { toast } from 'sonner'
import * as tauri from '@/services/tauri'
import type { Transaction as TauriTransaction } from '@/lib/types'

interface Quadro {
  id: string; name: string; description: string | null; icon: string; currency: string
  shareCode: string; ownerId: string
  owner: { id: string; name: string; avatar: string }
  members: { id: string; profileId: string; role: string; profile: { id: string; name: string; avatar: string } }[]
}

interface Transaction {
  id: string; type: 'income' | 'expense' | 'transfer'; description: string; amount: number
  status: 'confirmed' | 'pending' | 'cancelled'; date: string; category: string
  payerId: string; payeeId: string | null; dueDate: string | null
  paymentMethod: string; notes: string
  payer?: { id: string; name: string; avatar: string } | null
  payee?: { id: string; name: string; avatar: string } | null
}

interface ReportData {
  summary: { totalIncome: number; totalExpense: number; balance: number; transactionCount: number }
  liquidity: { available_balance: number; future_commitments: number; real_liquidity: number }
  categoryBreakdown: { category: string; income: number; expense: number; total: number }[]
  monthlyBreakdown: { month: string; income: number; expense: number; balance: number }[]
  memberBreakdown?: { profileId: string; name: string; income: number; expense: number; balance: number }[]
  recentTransactions: Transaction[]
}

function centsToUnits(cents: number): number {
  return cents / 100
}

function toUiTransaction(t: TauriTransaction): Transaction {
  return {
    id: String(t.id),
    type: t.transactionType,
    description: t.description,
    amount: centsToUnits(t.amountCents),
    status: t.status,
    date: t.transactionDate,
    category: '',
    payerId: String(t.payerId ?? ''),
    payeeId: t.payeeId ? String(t.payeeId) : null,
    dueDate: null,
    paymentMethod: t.paymentMethod ?? '',
    notes: t.notes ?? '',
  }
}

function computeReport(transactions: Transaction[], months: number, _memberId: string): ReportData {
  const now = new Date()
  const cutoff = new Date(now.getFullYear(), now.getMonth() - months, 1)

  const filtered = transactions.filter((t) => new Date(t.date) >= cutoff && t.status !== 'cancelled')

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  const categories = [...new Set(filtered.map((t) => t.category || 'other'))]
  const categoryBreakdown = categories.map((cat) => {
    const catTx = filtered.filter((t) => (t.category || 'other') === cat)
    const income = catTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = catTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { category: cat, income, expense, total: income - expense }
  })

  const monthsSet = new Set<string>()
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    monthsSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  const monthlyBreakdown = [...monthsSet].map((month) => {
    const mTx = filtered.filter((t) => t.date.startsWith(month))
    const income = mTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = mTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { month, income, expense, balance: income - expense }
  })

  return {
    summary: { totalIncome, totalExpense, balance: totalIncome - totalExpense, transactionCount: filtered.length },
    liquidity: { available_balance: totalIncome - totalExpense, future_commitments: 0, real_liquidity: totalIncome - totalExpense },
    categoryBreakdown,
    monthlyBreakdown,
    recentTransactions: filtered.slice(0, 10),
  }
}

export function FinancialDashboard({ quadroId: initialQuadroId }: { quadro?: Quadro; quadroId?: string }) {
  const { selectedQuadroId, selectedProfileId, dashboardTab, navigate, goBack, setDashboardTab } = useNavigationStore()
  const [collapsed, setCollapsed] = useState(false)
  const commandPalette = useCommandPalette({
    onNewTransaction: () => { setEditingTransaction(null); setTransactionSheetOpen(true) },
    onImportCSV: () => setImportDialogOpen(true),
  })
  const [report, setReport] = useState<ReportData | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [transactionSheetOpen, setTransactionSheetOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [reportMonths, setReportMonths] = useState<number>(6)
  const [reportMemberId, setReportMemberId] = useState<string>('all')
  const [plannerMembers, setPlannerMembers] = useState<{ id: number; profileId: string; role: string; name: string | null; email: string | null }[]>([])

  const activeQuadroId = selectedQuadroId ?? initialQuadroId ?? null
  const quadroData = useQuadroById(activeQuadroId)

  const txnStoreTransactions = useTransactionStore((s) => s.transactions)
  const txnLoading = useTransactionStore((s) => s.loading)
  const loadTxnAll = useTransactionStore((s) => s.loadAll)
  const deleteTxn = useTransactionStore((s) => s.delete)
  const { deleteQuadro } = useQuadroActions()

  const selectedProfile = useSelectedProfile()
  const avatars = useAvatarStore((s) => s.avatars)
  const getKey = useAvatarKeyStore((s) => s.getKey)
  const resolveMemberAvatar = useCallback((profileId: string, avatarId: string | undefined): string => {
    if (avatarId) {
      const storedKey = getKey(avatarId)
      if (storedKey) return storedKey
    }
    let hash = 0
    for (let i = 0; i < profileId.length; i++) {
      hash = ((hash << 5) - hash) + profileId.charCodeAt(i)
      hash |= 0
    }
    return AVATAR_KEYS[Math.abs(hash) % AVATAR_KEYS.length]
  }, [getKey])

  // Load planner members when the dashboard opens
  useEffect(() => {
    if (!activeQuadroId) return
    ;(async () => {
      const result = await tauri.getPlannerMembers(1)
      if (result.success) {
        setPlannerMembers(
          result.data.map((pm) => ({
            id: pm.id,
            profileId: String(pm.member_id),
            role: pm.role,
            name: pm.name,
            email: pm.email,
          }))
        )
      }
    })()
  }, [activeQuadroId])

  // Build enriched members list with avatar info
  const enrichedMembers = useMemo(() => {
    return plannerMembers.map((pm) => {
      const avatar = avatars.find((a) => a.id === pm.profileId)
      return {
        id: String(pm.id),
        profileId: pm.profileId,
        role: pm.role,
        profile: {
          id: pm.profileId,
          name: pm.name || avatar?.name || 'Desconhecido',
          avatar: resolveMemberAvatar(pm.profileId, avatar?.id),
        },
      }
    })
  }, [plannerMembers, avatars, resolveMemberAvatar])

  const transactions = useMemo(() => {
    return txnStoreTransactions.map(toUiTransaction)
  }, [txnStoreTransactions])

  useEffect(() => {
    if (activeQuadroId) {
      loadTxnAll()
    }
  }, [activeQuadroId, loadTxnAll])

  useEffect(() => {
    if (transactions.length > 0) {
      setReport(computeReport(transactions, reportMonths, reportMemberId))
    }
  }, [transactions, reportMonths, reportMemberId])

  const loading = txnLoading

  const refreshTransactions = useCallback(async () => {
    await loadTxnAll()
  }, [loadTxnAll])

  const refreshReport = useCallback(async (_months?: number, _memberId?: string) => {
    setReport(computeReport(transactions, _months ?? reportMonths, _memberId ?? reportMemberId))
  }, [transactions, reportMonths, reportMemberId])

  const isOwner = quadroData?.ownerId === selectedProfileId
  const handleBack = () => goBack()

  const handleCopyShareCode = async () => {
    if (!quadroData?.shareCode) {
      toast.error('Codigo ainda nao carregado. Tente novamente.')
      return
    }
    try {
      await navigator.clipboard.writeText(quadroData.shareCode)
      toast.success(`Codigo copiado: ${quadroData.shareCode}`)
    } catch { toast.error('Erro ao copiar codigo') }
  }

  const handleChangeRole = async (profileId: string, newRole: string) => {
    if (!selectedProfileId) return
    const pm = plannerMembers.find((m) => m.profileId === profileId)
    if (!pm) {
      toast.error('Membro não encontrado')
      return
    }
    const result = await tauri.updateMemberRole(Number(selectedProfileId), pm.id, newRole)
    if (result.success) {
      toast.success('Cargo atualizado')
      // Refresh members
      const refresh = await tauri.getPlannerMembers(1)
      if (refresh.success) {
        setPlannerMembers(refresh.data.map((pm) => ({
          id: pm.id,
          profileId: String(pm.member_id),
          role: pm.role,
          name: pm.name,
          email: pm.email,
        })))
      }
    } else {
      toast.error(result.error.message)
    }
  }

  const handleRemoveMember = async (profileId: string) => {
    if (!selectedProfileId) return
    const pm = plannerMembers.find((m) => m.profileId === profileId)
    if (!pm) {
      toast.error('Membro não encontrado')
      return
    }
    const result = await tauri.removeMemberFromPlanner(Number(selectedProfileId), pm.id)
    if (result.success) {
      toast.success('Membro removido')
      setPlannerMembers((prev) => prev.filter((m) => m.profileId !== profileId))
    } else {
      toast.error(result.error.message)
    }
  }

  const handleTransferOwnership = async (_newOwnerId: string) => {
    toast.info('Transferência de propriedade disponível em breve')
  }

  const handleExportQuadro = async () => {
    toast.info('Exportação disponível em breve')
  }

  const handleDeleteQuadro = async () => {
    if (!activeQuadroId) return
    const ok = await deleteQuadro(activeQuadroId)
    if (ok) {
      toast.success('Quadro excluido')
      navigate('single-player')
    } else {
      toast.error('Erro ao excluir')
    }
  }

  const handleDeleteTransaction = async (id: string) => {
    const numericId = Number(id)
    if (isNaN(numericId)) {
      toast.error('Erro ao excluir transação')
      return
    }
    const ok = await deleteTxn(numericId)
    if (ok) {
      toast.success('Transacao excluida')
      refreshTransactions()
      refreshReport()
    } else {
      toast.error('Erro ao excluir')
    }
  }

  const overviewData = report ? {
    summary: {
      totalIncome: report.summary.totalIncome,
      totalExpense: report.summary.totalExpense,
      balance: report.summary.balance,
      transactionCount: report.summary.transactionCount,
      pendingIncome: transactions.filter(t => t.type === 'income' && t.status === 'pending').reduce((s, t) => s + t.amount, 0),
      pendingExpense: transactions.filter(t => t.type === 'expense' && t.status === 'pending').reduce((s, t) => s + t.amount, 0),
    },
    transactions: transactions
      .filter(t => t.status !== 'cancelled')
      .map(t => ({
        id: t.id, type: t.type as 'income' | 'expense' | 'transfer',
        description: t.description, amount: t.amount, status: t.status as 'confirmed' | 'pending',
        date: t.date, dueDate: t.dueDate, category: t.category,
        payerId: t.payerId, payeeId: t.payeeId,
        payer: t.payer || undefined, payee: t.payee || undefined,
      })),
    members: enrichedMembers.map(m => ({ profileId: m.profileId, profile: m.profile, role: m.role })),
  } : null

  const renderPage = () => {
    switch (dashboardTab) {
      case 'overview':
        return <DashboardOverview data={overviewData as any} loading={loading} onViewAllTransactions={() => setDashboardTab('transactions')} />
      case 'transactions':
        return (
          <TransactionList
            transactions={transactions}
            typeFilter={typeFilter} statusFilter={statusFilter} categoryFilter={categoryFilter} searchQuery={searchQuery}
            onTypeFilterChange={setTypeFilter} onStatusFilterChange={setStatusFilter}
            onCategoryFilterChange={setCategoryFilter} onSearchQueryChange={setSearchQuery}
            onNew={() => { setEditingTransaction(null); setTransactionSheetOpen(true) }}
            onImport={() => setImportDialogOpen(true)}
            onEdit={(t) => { setEditingTransaction(t); setTransactionSheetOpen(true) }}
            onDelete={handleDeleteTransaction}
            centsToBRL={centsToBRL}
          />
        )
      case 'reports':
        return <ReportsTab
          report={report || {
            summary: { totalIncome: 0, totalExpense: 0, balance: 0, transactionCount: 0 },
            liquidity: { available_balance: 0, future_commitments: 0, real_liquidity: 0 },
            categoryBreakdown: [],
            monthlyBreakdown: [],
          }}
          centsToBRL={centsToBRL}
          loading={loading}
          months={reportMonths}
          onMonthsChange={(m) => setReportMonths(m) }
          members={enrichedMembers}
          memberId={reportMemberId}
          onMemberChange={(mid) => setReportMemberId(mid) }
        />
      case 'settings':
        return (
          <QuadroSettings
            quadroData={{ ...quadroData, members: enrichedMembers } as any} selectedProfileId={selectedProfileId}
            isOwner={isOwner}
            onCopyShareCode={handleCopyShareCode} onExportQuadro={handleExportQuadro}
            onChangeRole={handleChangeRole} onRemoveMember={handleRemoveMember}
            onTransferOwnership={handleTransferOwnership} onDeleteQuadro={handleDeleteQuadro}
          />
        )
      default:
        return null
    }
  }

  return (
    <DashboardLayout
      collapsed={collapsed}
      onToggleCollapse={() => setCollapsed(!collapsed)}
      title={quadroData?.name || 'Carregando...'}
      pages={DASHBOARD_PAGES}
      currentTab={dashboardTab}
      onTabChange={setDashboardTab}
      onBack={handleBack}
      profile={selectedProfile}
      headerSlot={
        <>
          <NotificationBell profileId={selectedProfileId} />
          {quadroData?.id && (
            <SharePopover
              plannerId={quadroData.id}
            />
          )}
        </>
      }
    >
      {renderPage()}

      <TransactionSheet
        open={transactionSheetOpen}
        onOpenChange={(o) => { setTransactionSheetOpen(o); if (!o) setEditingTransaction(null) }}
        mode={editingTransaction ? 'edit' : 'create'}
        transaction={editingTransaction ? {
          id: editingTransaction.id, description: editingTransaction.description,
          amount: editingTransaction.amount, type: editingTransaction.type,
          category: editingTransaction.category, date: editingTransaction.date,
          dueDate: editingTransaction.dueDate, status: editingTransaction.status as 'pending' | 'confirmed',
          paymentMethod: editingTransaction.paymentMethod || '', payerId: editingTransaction.payerId,
          payeeId: editingTransaction.payeeId, notes: editingTransaction.notes || null,
          payer: editingTransaction.payer ? { name: editingTransaction.payer.name, avatar: editingTransaction.payer.avatar } : undefined,
          payee: editingTransaction.payee ? { name: editingTransaction.payee.name, avatar: editingTransaction.payee.avatar } : undefined,
        } : null}
        profileId={selectedProfileId || ''}
        members={enrichedMembers}
        onSuccess={() => { setTransactionSheetOpen(false); setEditingTransaction(null); refreshTransactions(); refreshReport() }}
      />

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Importar Transacoes</DialogTitle>
            <DialogDescription>Importe de um arquivo CSV</DialogDescription>
          </DialogHeader>
          <TransactionImport
        profileId={selectedProfileId || ''}
            onSuccess={() => { setImportDialogOpen(false); refreshTransactions(); refreshReport() }}
            onCancel={() => setImportDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <CommandPalette
        open={commandPalette.open} onOpenChange={commandPalette.setOpen}
        onNewTransaction={() => { setEditingTransaction(null); setTransactionSheetOpen(true) }}
        onImportCSV={() => setImportDialogOpen(true)}
      />
    </DashboardLayout>
  )
}
