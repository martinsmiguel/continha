<script lang="ts">
  /**
   * Transactions List Page
   * 
   * Displays all transactions with ability to add, edit, and delete.
   */
  
import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { transactionsStore, membersStore } from '$lib/stores';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';
import TransactionItem from '$lib/components/domain/TransactionItem.svelte';
import MemberAvatar from '$lib/components/domain/MemberAvatar.svelte';
import Icon from '$lib/components/base/Icon.svelte';
import type { Transaction } from '$lib/types';
  
  // Load data on mount
  onMount(() => {
    transactionsStore.loadAll();
    membersStore.loadAll();
  });
  
  function handleNewTransaction() {
    goto('/transactions/new');
  }
  
  function handleEditTransaction(transaction: Transaction) {
    goto(`/transactions/${transaction.id}`);
  }
  
  async function handleDeleteTransaction(transaction: Transaction) {
    if (confirm(`Delete transaction "${transaction.description}"?`)) {
      await transactionsStore.delete(transaction.id);
    }
  }
  
  function handleConfirmTransaction(transaction: Transaction) {
    transactionsStore.confirm(transaction.id);
  }
  
  // Filter state
  let filterType = $state<'all' | 'expense' | 'income' | 'transfer'>('all');
  let filterStatus = $state<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  
  // Filtered transactions
  const filteredTransactions = $derived(
    $transactionsStore.transactions.filter(t => {
      const typeMatch = filterType === 'all' || t.transactionType === filterType;
      const statusMatch = filterStatus === 'all' || t.status === filterStatus;
      return typeMatch && statusMatch;
    })
  );
  
  // Get member name by ID
  function getMemberName(memberId: number | null): string {
    if (!memberId) return 'Unknown';
    const member = $membersStore.members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  }
</script>

<div class="transactions-page">
  <!-- Header -->
  <header class="page-header">
    <div class="page-header__left">
      <h1 class="page-title">Transactions</h1>
      <p class="page-subtitle">
        {$transactionsStore.transactions.length} total
        {#if $transactionsStore.loading}
          (loading...)
        {/if}
      </p>
    </div>
    <GlassButton variant="primary" onclick={handleNewTransaction}>
      + New Transaction
    </GlassButton>
  </header>
  
  <!-- Filters -->
  <GlassCard variant="default" padding="md" class="filters-card">
    <div class="filters">
      <div class="filter-group">
        <label class="filter-label">Type</label>
        <div class="filter-buttons">
          {#each ['all', 'expense', 'income', 'transfer'] as type}
            <button
              class="filter-button"
              class:filter-button--active={filterType === type}
              onclick={() => filterType = type as typeof filterType}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          {/each}
        </div>
      </div>
      
      <div class="filter-group">
        <label class="filter-label">Status</label>
        <div class="filter-buttons">
          {#each ['all', 'pending', 'confirmed', 'cancelled'] as status}
            <button
              class="filter-button"
              class:filter-button--active={filterStatus === status}
              onclick={() => filterStatus = status as typeof filterStatus}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          {/each}
        </div>
      </div>
    </div>
  </GlassCard>
  
  <!-- Error -->
  {#if $transactionsStore.error}
    <GlassCard variant="default" padding="md" class="error-card">
      <p class="error-message">{$transactionsStore.error}</p>
      <GlassButton variant="ghost" size="sm" onclick={() => transactionsStore.clearError()}>
        Dismiss
      </GlassButton>
    </GlassCard>
  {/if}
  
  <!-- Transactions List -->
  <div class="transactions-list">
    {#if filteredTransactions.length === 0}
      <GlassCard variant="default" padding="xl" class="empty-card">
        <div class="empty-state">
          <div class="empty-icon"><Icon name="clipboard-document" size="xl" /></div>
          <h3 class="empty-title">No transactions found</h3>
          <p class="empty-text">
            {#if filterType !== 'all' || filterStatus !== 'all'}
              Try adjusting your filters
            {:else}
              Create your first transaction to get started
            {/if}
          </p>
          {#if filterType === 'all' && filterStatus === 'all'}
            <GlassButton variant="primary" onclick={handleNewTransaction}>
              Create Transaction
            </GlassButton>
          {/if}
        </div>
      </GlassCard>
    {:else}
      {#each filteredTransactions as transaction (transaction.id)}
        <div class="transaction-wrapper">
          <TransactionItem
            {transaction}
            members={$membersStore.members}
            onClick={handleEditTransaction}
          />
          
          <!-- Action buttons -->
          <div class="transaction-actions">
            {#if transaction.status === 'pending'}
              <GlassButton
                variant="secondary"
                size="sm"
                onclick={() => handleConfirmTransaction(transaction)}
              >
                Confirm
              </GlassButton>
            {/if}
            <GlassButton
              variant="ghost"
              size="sm"
              onclick={() => handleEditTransaction(transaction)}
            >
              Edit
            </GlassButton>
            <GlassButton
              variant="ghost"
              size="sm"
              onclick={() => handleDeleteTransaction(transaction)}
            >
              Delete
            </GlassButton>
          </div>
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  .transactions-page {
    max-width: 900px;
    margin: 0 auto;
    padding: 24px;
    min-height: 100vh;
  }
  
  /* Header */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  
  .page-header__left {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .page-title {
    font-size: 24px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.95);
    margin: 0;
  }
  
  .page-subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
  
  /* Filters */
  :global(.filters-card) {
    margin-bottom: 24px;
  }
  
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
  }
  
  .filter-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .filter-label {
    font-size: 12px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.5);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  .filter-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  
  .filter-button {
    padding: 8px 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .filter-button:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
  }
  
  .filter-button--active {
    background: rgba(124, 58, 237, 0.2);
    border-color: rgba(124, 58, 237, 0.5);
    color: rgba(255, 255, 255, 0.95);
  }
  
  /* Error */
  :global(.error-card) {
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  
  .error-message {
    color: #F87171;
    margin: 0;
  }
  
  /* Transactions List */
  .transactions-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .transaction-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .transaction-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .transaction-wrapper:hover .transaction-actions {
    opacity: 1;
  }
  
  /* Empty State */
  :global(.empty-card) {
    text-align: center;
  }
  
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 32px;
  }
  
  .empty-icon {
    font-size: 48px;
    opacity: 0.5;
  }
  
  .empty-title {
    font-size: 20px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
    margin: 0;
  }
  
  .empty-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
</style>
