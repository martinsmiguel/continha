<script lang="ts">
/**
 * Edit Transaction Page
 *
 * Page for editing an existing transaction.
 */

import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { page } from '$app/stores';
import { membersStore, transactionsStore } from '$lib/stores';
import TransactionForm from '$lib/components/domain/TransactionForm.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import Icon from '$lib/components/base/Icon.svelte';
import type { Transaction, UpdateTransactionRequest } from '$lib/types';
  
  // Get transaction ID from URL
  const transactionId = $derived(parseInt($page.params.id));
  
  // Current transaction
  let transaction = $state<Transaction | null>(null);
  let loading = $state(true);
  
  // Load data on mount
  onMount(async () => {
    await Promise.all([
      membersStore.loadAll(),
      loadTransaction()
    ]);
  });
  
  async function loadTransaction() {
    loading = true;
    // Try to find in store first
    const found = $transactionsStore.transactions.find(t => t.id === transactionId);
    if (found) {
      transaction = found;
      loading = false;
      return;
    }
    
    // Otherwise load all transactions
    await transactionsStore.loadAll();
    const loaded = $transactionsStore.transactions.find(t => t.id === transactionId);
    if (loaded) {
      transaction = loaded;
    }
    loading = false;
  }
  
  async function handleSubmit(data: UpdateTransactionRequest) {
    const updated = await transactionsStore.update(data);
    if (updated) {
      goto('/transactions');
    }
  }
  
  function handleCancel() {
    goto('/transactions');
  }
  
  function goBack() {
    goto('/transactions');
  }
  
  async function handleDelete() {
    if (!transaction) return;
    
    if (confirm(`Delete transaction "${transaction.description}"?`)) {
      const success = await transactionsStore.delete(transaction.id);
      if (success) {
        goto('/transactions');
      }
    }
  }
</script>

<div class="edit-transaction-page">
  <!-- Header -->
  <header class="page-header">
    <GlassButton variant="ghost" size="sm" onclick={goBack}>
      ← Back
    </GlassButton>
    <h1 class="page-title">Edit Transaction</h1>
    {#if transaction}
      <GlassButton variant="ghost" size="sm" onclick={handleDelete}>
        Delete
      </GlassButton>
    {:else}
      <div class="spacer" />
    {/if}
  </header>
  
  <!-- Error -->
  {#if $transactionsStore.error}
    <div class="error-banner">
      <p class="error-message">{$transactionsStore.error}</p>
      <GlassButton variant="ghost" size="sm" onclick={() => transactionsStore.clearError()}>
        Dismiss
      </GlassButton>
    </div>
  {/if}
  
  <!-- Loading -->
  {#if loading}
    <GlassCard variant="default" padding="xl" class="loading-card">
      <div class="loading-state">
        <div class="loading-spinner" />
        <p>Loading transaction...</p>
      </div>
    </GlassCard>
  {:else if !transaction}
    <GlassCard variant="default" padding="xl" class="not-found-card">
      <div class="not-found-state">
        <div class="not-found-icon"><Icon name="magnifying-glass" size="xl" /></div>
        <h3 class="not-found-title">Transaction not found</h3>
        <p class="not-found-text">The transaction you're looking for doesn't exist or has been deleted.</p>
        <GlassButton variant="primary" onclick={goBack}>
          Back to Transactions
        </GlassButton>
      </div>
    </GlassCard>
  {:else}
    <!-- Form -->
    <div class="form-container">
      <TransactionForm
        {transaction}
        members={$membersStore.members}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  {/if}
</div>

<style>
  .edit-transaction-page {
    max-width: 600px;
    margin: 0 auto;
    padding: 24px;
    min-height: 100vh;
  }
  
  /* Header */
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    margin: 0;
  }
  
  .spacer {
    width: 60px;
  }
  
  /* Error Banner */
  .error-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    margin-bottom: 24px;
    background: rgba(248, 113, 113, 0.1);
    border: 1px solid rgba(248, 113, 113, 0.3);
    border-radius: 12px;
  }
  
  .error-message {
    color: #F87171;
    margin: 0;
    font-size: 14px;
  }
  
  /* Loading State */
  :global(.loading-card) {
    text-align: center;
  }
  
  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 48px;
  }
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(255, 255, 255, 0.1);
    border-top-color: #7C3AED;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  
  .loading-state p {
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
  
  /* Not Found State */
  :global(.not-found-card) {
    text-align: center;
  }
  
  .not-found-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 48px;
  }
  
  .not-found-icon {
    font-size: 48px;
    opacity: 0.5;
  }
  
  .not-found-title {
    font-size: 20px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
    margin: 0;
  }
  
  .not-found-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
  
  /* Form Container */
  .form-container {
    animation: fadeIn 0.3s ease-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
