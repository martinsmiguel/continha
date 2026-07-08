/**
 * FinancialDashboard Screen Contract
 * 
 * ## Responsabilidade
 * Dashboard principal do quadro financeiro:
 * - Sidebar colapsavel (nav entre abas)
 * - 4 abas: Overview, Transactions, Reports, Settings
 * 
 * ## Navegacao
 * - Sidebar -> navega entre abas
 * - Voltar -> SinglePlayerScreen
 * - Settings -> SettingsScreen
 * 
 * ## Componentes Reutilizados
 * - ProfileAvatar (components/)
 * - NotificationBell (components/)
 * - ThemeToggle (components/)
 * - TransactionSheet (components/)
 * - CommandPalette (components/)
 * - Button, Card, Input, Badge, Table, Select (components/ui/)
 * 
 * ## Componentes Proprios
 * - DashboardSidebar (components/dashboard-layout.tsx)
 * - OverviewTab (components/dashboard/dashboard-overview.tsx)
 * - TransactionsTab (inline na tela)
 * - ReportsTab (inline na tela)
 * - DashboardSettingsTab (inline na tela)
 * 
 * ## Estado Necessario
 * - selectedQuadroId (do useAppStore)
 * - dashboardTab (do useAppStore)
 * - quadro data (fetch /api/quadros/[id])
 * - transactions (fetch /api/quadros/[id]/transactions)
 * 
 * ## Dependencias de API
 * - GET /api/quadros/[id]
 * - GET /api/quadros/[id]/transactions
 * - POST /api/quadros/[id]/transactions
 * - PUT /api/quadros/[id]/transactions/[id]
 * - DELETE /api/quadros/[id]/transactions/[id]
 * - POST /api/quadros/[id]/transactions/import-csv
 * - GET /api/quadros/export
 * 
 * ## Features
 * - [x] Overview com metricas (4 cards, graficos, transacoes recentes)
 * - [x] Transacoes com CRUD completo
 * - [x] Filtros de transacao (tipo, status, data, busca)
 * - [x] Importar CSV
 * - [x] Exportar CSV
 * - [x] Paginacao
 * - [x] Relatorios (graficos de categoria, mensal)
 * - [x] Settings do quadro (membros, exportar, excluir)
 * - [x] Sidebar colapsavel
 * - [x] Mobile responsive
 * 
 * ## Status: Concluida
 */

export interface FinancialDashboardContract {
  // Estado
  quadro: Quadro | null
  transactions: Transaction[]
  loading: boolean
  dashboardTab: 'overview' | 'transactions' | 'reports' | 'settings'
  
  // Acoes
  setDashboardTab: (tab: DashboardTab) => void
  addTransaction: (data: CreateTransactionData) => Promise<void>
  updateTransaction: (id: string, data: UpdateTransactionData) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  importTransactions: (file: File) => Promise<void>
  exportTransactions: () => Promise<void>
  navigate: (view: string) => void
}

export interface Quadro {
  id: string
  name: string
  description: string | null
  icon: string
  currency: string
  owner: {
    id: string
    name: string
    avatar: string
  }
  members: QuadroMember[]
}

export interface QuadroMember {
  id: string
  profileId: string
  role: string
  profile: {
    id: string
    name: string
    avatar: string
  }
}

export interface Transaction {
  id: string
  quadroId: string
  type: 'income' | 'expense' | 'transfer'
  description: string
  amount: number
  currency: string
  category: string
  paymentMethod: string
  payerId: string
  payeeId: string | null
  notes: string
  status: 'confirmed' | 'pending' | 'cancelled'
  date: string
  dueDate: string | null
  createdBy: string
  createdAt: string
  creator: {
    id: string
    name: string
    avatar: string
  }
  payer: {
    id: string
    name: string
    avatar: string
  }
  payee: {
    id: string
    name: string
    avatar: string
  } | null
}

export interface CreateTransactionData {
  type: 'income' | 'expense' | 'transfer'
  description: string
  amount: number
  category: string
  date: string
  dueDate?: string | null
  status: 'confirmed' | 'pending' | 'cancelled'
  paymentMethod: string
  payerId: string
  payeeId: string | null
  notes: string
}

export interface UpdateTransactionData {
  status?: 'confirmed' | 'pending' | 'cancelled'
}

export type DashboardTab = 'overview' | 'transactions' | 'reports' | 'settings'
