import { create } from 'zustand'
import type {
  Transaction,
  TransactionId,
  CreateTransactionRequest,
  UpdateTransactionRequest,
} from '../lib/types'
import * as tauri from '../services/tauri'

interface TransactionState {
  transactions: Transaction[]
  selectedTransaction: Transaction | null
  loading: boolean
  error: string | null
}

interface TransactionActions {
  loadAll: () => Promise<void>
  loadByMember: (memberId: number) => Promise<void>
  loadByStatus: (status: string) => Promise<void>
  create: (request: CreateTransactionRequest) => Promise<Transaction | null>
  update: (request: UpdateTransactionRequest) => Promise<Transaction | null>
  confirm: (id: TransactionId) => Promise<Transaction | null>
  cancel: (id: TransactionId) => Promise<Transaction | null>
  delete: (id: TransactionId) => Promise<boolean>
  select: (transaction: Transaction | null) => void
  clearError: () => void
  reset: () => void
}

type TransactionStore = TransactionState & TransactionActions

const initialState: TransactionState = {
  transactions: [],
  selectedTransaction: null,
  loading: false,
  error: null,
}

export const useTransactionStore = create<TransactionStore>()((set) => ({
  ...initialState,

  loadAll: async () => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.listTransactions()
      if (result.success) {
        set({ transactions: result.data, loading: false })
      } else {
        set({ transactions: [], loading: false, error: result.error.message })
      }
    } catch (error) {
      set({
        transactions: [],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load transactions',
      })
    }
  },

  loadByMember: async (memberId: number) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.listTransactionsByMember(memberId)
      if (result.success) {
        set({ transactions: result.data, loading: false })
      } else {
        set({ transactions: [], loading: false, error: result.error.message })
      }
    } catch (error) {
      set({
        transactions: [],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load transactions',
      })
    }
  },

  loadByStatus: async (status: string) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.listTransactionsByStatus(status)
      if (result.success) {
        set({ transactions: result.data, loading: false })
      } else {
        set({ transactions: [], loading: false, error: result.error.message })
      }
    } catch (error) {
      set({
        transactions: [],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load transactions',
      })
    }
  },

  create: async (request: CreateTransactionRequest) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.createTransaction(request)
      if (result.success) {
        set(state => ({
          transactions: [...state.transactions, result.data],
          loading: false,
        }))
        return result.data
      } else {
        set({ loading: false, error: result.error.message })
        return null
      }
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to create transaction',
      })
      return null
    }
  },

  update: async (request: UpdateTransactionRequest) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.updateTransaction(request)
      if (result.success) {
        set(state => ({
          transactions: state.transactions.map(t =>
            t.id === request.id ? result.data : t
          ),
          selectedTransaction:
            state.selectedTransaction?.id === request.id
              ? result.data
              : state.selectedTransaction,
          loading: false,
        }))
        return result.data
      } else {
        set({ loading: false, error: result.error.message })
        return null
      }
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to update transaction',
      })
      return null
    }
  },

  confirm: async (id: TransactionId) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.confirmTransaction(id)
      if (result.success) {
        set(state => ({
          transactions: state.transactions.map(t =>
            t.id === id ? result.data : t
          ),
          selectedTransaction:
            state.selectedTransaction?.id === id ? result.data : state.selectedTransaction,
          loading: false,
        }))
        return result.data
      } else {
        set({ loading: false, error: result.error.message })
        return null
      }
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to confirm transaction',
      })
      return null
    }
  },

  cancel: async (id: TransactionId) => {
    set({ loading: true, error: null })
    try {
      const result = await tauri.cancelTransaction(id)
      if (result.success) {
        set(state => ({
          transactions: state.transactions.map(t =>
            t.id === id ? result.data : t
          ),
          selectedTransaction:
            state.selectedTransaction?.id === id ? result.data : state.selectedTransaction,
          loading: false,
        }))
        return result.data
      } else {
        set({ loading: false, error: result.error.message })
        return null
      }
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to cancel transaction',
      })
      return null
    }
  },

  delete: async (id: TransactionId) => {
    try {
      const result = await tauri.deleteTransaction(id)
      if (result.success) {
        set(state => ({
          transactions: state.transactions.filter(t => t.id !== id),
          selectedTransaction:
            state.selectedTransaction?.id === id ? null : state.selectedTransaction,
        }))
        return true
      }
      return false
    } catch (error) {
      return false
    }
  },

  select: (transaction: Transaction | null) => {
    set({ selectedTransaction: transaction })
  },

  clearError: () => {
    set({ error: null })
  },

  reset: () => {
    set(initialState)
  },
}))

export const transactionsCount = () => useTransactionStore.getState().transactions.length

export const pendingTransactions = () =>
  useTransactionStore.getState().transactions.filter(t => t.status === 'pending')

export const confirmedTransactions = () =>
  useTransactionStore.getState().transactions.filter(t => t.status === 'confirmed')
