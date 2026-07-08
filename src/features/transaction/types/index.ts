export interface Transaction {
  id: string
  type: 'income' | 'expense' | 'transfer'
  description: string
  amount: number
  status: 'confirmed' | 'pending' | 'cancelled'
  date: string
  category: string
  payerId: string
  payeeId: string | null
  dueDate: string | null
  paymentMethod: string
  notes: string
  payer?: { id: string; name: string; avatar: string } | null
  payee?: { id: string; name: string; avatar: string } | null
}

export interface TransactionListProps {
  transactions: Transaction[]
  typeFilter: string
  statusFilter: string
  categoryFilter: string
  searchQuery: string
  onTypeFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onCategoryFilterChange: (value: string) => void
  onSearchQueryChange: (value: string) => void
  onNew: () => void
  onImport: () => void
  onEdit: (transaction: Transaction) => void
  onDelete: (id: string) => void
  centsToBRL: (cents: number) => string
}
