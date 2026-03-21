/**
 * Transactions Store
 * 
 * Svelte store for managing transaction state.
 * Connects to Tauri backend commands.
 */

import { writable, derived } from 'svelte/store';
import type { Transaction, CreateTransactionRequest, UpdateTransactionRequest } from '$lib/types';
import * as tauri from '$lib/services/tauri';

// =============================================================================
// STATE
// =============================================================================

interface TransactionsState {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
}

const initialState: TransactionsState = {
  transactions: [],
  loading: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

function createTransactionsStore() {
  const { subscribe, set, update } = writable<TransactionsState>(initialState);

  return {
    subscribe,

    // =============================================================================
    // ACTIONS
    // =============================================================================

    async loadAll(): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listTransactions();
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: result.data,
          loading: false,
        }));
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
      }
    },

    async loadByMember(memberId: number): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listTransactionsByMember(memberId);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: result.data,
          loading: false,
        }));
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
      }
    },

    async create(request: CreateTransactionRequest): Promise<Transaction | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.createTransaction(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: [result.data, ...state.transactions],
          loading: false,
        }));
        return result.data;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return null;
      }
    },

    async update(request: UpdateTransactionRequest): Promise<Transaction | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.updateTransaction(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: state.transactions.map(t => 
            t.id === result.data.id ? result.data : t
          ),
          loading: false,
        }));
        return result.data;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return null;
      }
    },

    async delete(id: number): Promise<boolean> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.deleteTransaction(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: state.transactions.filter(t => t.id !== id),
          loading: false,
        }));
        return true;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return false;
      }
    },

    async confirm(id: number): Promise<Transaction | null> {
      const result = await tauri.confirmTransaction(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: state.transactions.map(t => 
            t.id === result.data.id ? result.data : t
          ),
        }));
        return result.data;
      }
      return null;
    },

    async cancel(id: number): Promise<Transaction | null> {
      const result = await tauri.cancelTransaction(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          transactions: state.transactions.map(t => 
            t.id === result.data.id ? result.data : t
          ),
        }));
        return result.data;
      }
      return null;
    },

    clearError(): void {
      update(state => ({ ...state, error: null }));
    },

    reset(): void {
      set(initialState);
    },
  };
}

export const transactionsStore = createTransactionsStore();

// =============================================================================
// DERIVED STORES
// =============================================================================

export const confirmedTransactions = derived(
  transactionsStore,
  $store => $store.transactions.filter(t => t.status === 'confirmed')
);

export const pendingTransactions = derived(
  transactionsStore,
  $store => $store.transactions.filter(t => t.status === 'pending')
);

export const totalBalance = derived(
  confirmedTransactions,
  $transactions => {
    return $transactions.reduce((sum, t) => {
      if (t.transactionType === 'income') {
        return sum + t.amountCents;
      } else if (t.transactionType === 'expense') {
        return sum - t.amountCents;
      }
      return sum;
    }, 0);
  }
);

export const expensesTotal = derived(
  confirmedTransactions,
  $transactions => {
    return $transactions
      .filter(t => t.transactionType === 'expense')
      .reduce((sum, t) => sum + t.amountCents, 0);
  }
);

export const incomeTotal = derived(
  confirmedTransactions,
  $transactions => {
    return $transactions
      .filter(t => t.transactionType === 'income')
      .reduce((sum, t) => sum + t.amountCents, 0);
  }
);
