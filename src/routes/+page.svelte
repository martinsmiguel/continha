<script lang="ts">
  /**
   * Home Page - Dashboard
   * 
   * Main dashboard with real data from stores.
   * Features: Balance cards, recent transactions, quick actions.
   */
  
import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { tokens } from '$lib/design/tokens';
import { transactionsStore, membersStore, totalBalance, plannerStore } from '$lib/stores';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';
import BalanceCard from '$lib/components/domain/BalanceCard.svelte';
import TransactionItem from '$lib/components/domain/TransactionItem.svelte';
import MemberAvatar from '$lib/components/domain/MemberAvatar.svelte';
import type { TransactionDisplay } from '$lib/types';
  
  // Load data on mount
  onMount(() => {
    // ADR-009: Dashboard só acessível com planner selecionado
    if (!plannerStore.selectedPlanner) {
      goto('/menu');
      return;
    }

    transactionsStore.loadAll();
    membersStore.loadAll();
  });
  
  // Get recent transactions (last 5)
  const recentTransactions = $derived(
    $transactionsStore.transactions
      .slice(0, 5)
      .map(t => ({
        ...t,
        amountFormatted: formatCurrency(t.amountCents),
        isNegative: t.transactionType === 'expense' || (t.transactionType === 'transfer' && t.payerId === 1),
        payerName: getMemberName(t.payerId),
        payeeName: t.payeeId ? getMemberName(t.payeeId) : undefined,
      })) as TransactionDisplay[]
  );
  
  // Format currency
  function formatCurrency(amountCents: number): string {
    const value = amountCents / 100;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }
  
  // Get member name
  function getMemberName(memberId: number | null): string {
    if (!memberId) return 'Unknown';
    const member = $membersStore.members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  }
  
  // Navigation handlers
  function handleNewTransaction() {
    goto('/transactions/new');
  }
  
  function handleViewTransactions() {
    goto('/transactions');
  }
  
  function handleEditTransaction(transaction: TransactionDisplay) {
    goto(`/transactions/${transaction.id}`);
  }
</script>

<div class="dashboard">
  <!-- Header -->
  <header class="dashboard__header">
    <div class="dashboard__title-section">
      <h1 class="dashboard__title">Continha</h1>
      <p class="dashboard__subtitle">Financial coordination</p>
    </div>
    
    <div class="dashboard__actions">
      <GlassButton variant="ghost" size="sm" onclick={() => goto('/transactions')}>
        All Transactions
      </GlassButton>
      {#if $membersStore.members[0]}
        <MemberAvatar member={$membersStore.members[0]} size="md" showStatus={true} isOnline={true} />
      {/if}
    </div>
  </header>
  
  <!-- Balance Section -->
  <section class="dashboard__balance">
    <BalanceCard 
      title="Available Balance" 
      amount={$totalBalance} 
      currency="BRL"
      showTrend={true}
      trend={$totalBalance >= 0 ? 'up' : 'down'}
    />
    
    <div class="dashboard__quick-stats">
      <GlassCard variant="default" padding="lg" class="stat-card">
        <div class="stat-card__label">Members</div>
        <div class="stat-card__value">{$membersStore.members.length}</div>
      </GlassCard>
      
      <GlassCard variant="default" padding="lg" class="stat-card">
        <div class="stat-card__label">Transactions</div>
        <div class="stat-card__value">{$transactionsStore.transactions.length}</div>
      </GlassCard>
    </div>
  </section>
  
  <!-- Quick Actions -->
  <section class="dashboard__actions-bar">
    <GlassButton variant="primary" size="md" onclick={handleNewTransaction}>
      + New Transaction
    </GlassButton>
    <GlassButton variant="secondary" size="md" onclick={() => goto('/transactions')}>
      View All
    </GlassButton>
    <GlassButton variant="ghost" size="md">
      Reports
    </GlassButton>
  </section>
  
  <!-- Recent Transactions -->
  <section class="dashboard__transactions">
    <div class="dashboard__section-header">
      <h2 class="dashboard__section-title">Recent Transactions</h2>
      <GlassButton variant="ghost" size="sm" onclick={handleViewTransactions}>
        View All
      </GlassButton>
    </div>
    
    <div class="dashboard__transaction-list">
      {#if $transactionsStore.loading}
        <GlassCard variant="default" padding="lg" class="loading-card">
          <div class="loading-state">
            <div class="loading-spinner" />
            <p>Loading transactions...</p>
          </div>
        </GlassCard>
      {:else if recentTransactions.length === 0}
        <GlassCard variant="default" padding="xl" class="empty-card">
          <div class="empty-state">
            <div class="empty-icon">[DOC]</div>
            <h3 class="empty-title">No transactions yet</h3>
            <p class="empty-text">Create your first transaction to get started</p>
            <GlassButton variant="primary" onclick={handleNewTransaction}>
              Create Transaction
            </GlassButton>
          </div>
        </GlassCard>
      {:else}
        {#each recentTransactions as transaction (transaction.id)}
          <TransactionItem 
            {transaction} 
            members={$membersStore.members}
            onClick={handleEditTransaction}
          />
        {/each}
      {/if}
    </div>
  </section>
  
  <!-- Members Section -->
  <section class="dashboard__members">
    <div class="dashboard__section-header">
      <h2 class="dashboard__section-title">Group Members</h2>
      <GlassButton variant="ghost" size="sm">Manage</GlassButton>
    </div>
    
    <div class="dashboard__members-list">
      {#if $membersStore.loading}
        <GlassCard variant="default" padding="lg">
          <div class="loading-state">
            <div class="loading-spinner" />
            <p>Loading members...</p>
          </div>
        </GlassCard>
      {:else if $membersStore.members.length === 0}
        <GlassCard variant="default" padding="xl">
          <div class="empty-state">
            <div class="empty-icon">[GRP]</div>
            <h3 class="empty-title">No members yet</h3>
            <p class="empty-text">Add members to start tracking transactions</p>
          </div>
        </GlassCard>
      {:else}
        {#each $membersStore.members as member (member.id)}
          <GlassCard variant="default" padding="md" class="member-card">
            <div class="member-card__content">
              <MemberAvatar {member} size="lg" />
              <div class="member-card__info">
                <div class="member-card__name">{member.name}</div>
                <div class="member-card__email">{member.email || 'No email'}</div>
              </div>
              <div class="member-card__status" class:member-card__status--active={member.isActive}>
                {member.isActive ? 'Active' : 'Inactive'}
              </div>
            </div>
          </GlassCard>
        {/each}
      {/if}
    </div>
  </section>
</div>

<style>
  .dashboard {
    max-width: 1200px;
    margin: 0 auto;
    padding: 24px;
    min-height: 100vh;
  }
  
  /* Header */
  .dashboard__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  
  .dashboard__title {
    font-size: 28px;
    font-weight: 700;
    background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }
  
  .dashboard__subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 4px 0 0 0;
  }
  
  .dashboard__actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  /* Balance Section */
  .dashboard__balance {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    margin-bottom: 32px;
  }
  
  @media (min-width: 768px) {
    .dashboard__balance {
      grid-template-columns: 2fr 1fr;
    }
  }
  
  .dashboard__quick-stats {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  :global(.stat-card) {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .stat-card__label {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.5);
  }
  
  .stat-card__value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 28px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
  }
  
  /* Actions Bar */
  .dashboard__actions-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 32px;
    padding: 16px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  
  /* Loading State */
  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 32px;
    text-align: center;
  }
  
  .loading-spinner {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(255, 255, 255, 0.1);
    border-top-color: #7C3AED;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .loading-state p {
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
  
  /* Transactions Section */
  .dashboard__transactions {
    margin-bottom: 32px;
  }
  
  .dashboard__section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  
  .dashboard__section-title {
    font-size: 20px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    margin: 0;
  }
  
  .dashboard__transaction-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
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
  
  /* Members Section */
  .dashboard__members {
    margin-bottom: 32px;
  }
  
  .dashboard__members-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  @media (min-width: 640px) {
    .dashboard__members-list {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  
  :global(.member-card) {
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  :global(.member-card:hover) {
    transform: translateY(-2px);
  }
  
  .member-card__content {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  .member-card__info {
    flex: 1;
    min-width: 0;
  }
  
  .member-card__name {
    font-size: 16px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .member-card__email {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .member-card__status {
    font-size: 12px;
    font-weight: 500;
    padding: 4px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.5);
  }
  
  .member-card__status--active {
    background: rgba(20, 184, 166, 0.2);
    color: #14B8A6;
  }
</style>
