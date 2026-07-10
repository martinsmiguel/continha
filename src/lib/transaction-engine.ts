/**
 * Transaction Engine – utility functions for the financial dashboard.
 * Amounts are stored as Int in CENTS (e.g. 150050 for R$ 1.500,50).
 * "centsToBRL" converte centavos para formato de exibição em reais.
 */

// ─── Currency formatting ────────────────────────────────────────────
export function centsToBRL(value: number): string {
  const reais = value / 100
  return reais.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

// ─── Due-date helpers ───────────────────────────────────────────────

interface DueDateInfo {
  urgency: 'overdue' | 'urgent' | 'soon' | 'normal' | 'none'
  label: string
  color: string
  borderColor: string
  bg: string
}

export function getDueDateInfo(dueDate: string, status: string): DueDateInfo {
  if (status === 'confirmed') {
    return { urgency: 'none', label: '', color: '', borderColor: '', bg: '' }
  }

  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)

  const diffMs = due.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return {
      urgency: 'overdue',
      label: `Vencida há ${Math.abs(diffDays)} dia${Math.abs(diffDays) !== 1 ? 's' : ''}`,
      color: 'text-[var(--palette-rose-500)]',
      borderColor: 'border-[var(--palette-rose-500)]/30',
      bg: 'bg-[var(--palette-rose-500)]/5',
    }
  }

  if (diffDays === 0) {
    return {
      urgency: 'urgent',
      label: 'Vence hoje',
      color: 'text-[var(--palette-rose-500)]',
      borderColor: 'border-[var(--palette-rose-500)]/30',
      bg: 'bg-[var(--palette-rose-500)]/5',
    }
  }

  if (diffDays <= 3) {
    return {
      urgency: 'urgent',
      label: `Vence em ${diffDays} dia${diffDays !== 1 ? 's' : ''}`,
      color: 'text-[var(--palette-rose-500)]',
      borderColor: 'border-[var(--palette-rose-500)]/20',
      bg: 'bg-[var(--palette-rose-500)]/5',
    }
  }

  if (diffDays <= 7) {
    return {
      urgency: 'soon',
      label: `Em ${diffDays} dias`,
      color: 'text-[var(--palette-amber-500)]',
      borderColor: 'border-[var(--palette-amber-500)]/20',
      bg: 'bg-[var(--palette-amber-500)]/5',
    }
  }

  return {
    urgency: 'normal',
    label: formatDueDate(dueDate),
    color: 'text-[var(--palette-sky-500)]',
    borderColor: 'border-[var(--palette-sky-500)]/20',
    bg: 'bg-[var(--palette-sky-500)]/5',
  }
}

export function formatDueDate(dueDate: string): string {
  const date = new Date(dueDate)
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
}
