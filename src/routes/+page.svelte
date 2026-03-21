<script lang="ts">
  /**
   * Home Page - Dashboard
   * 
   * Main dashboard with Liquid Glass Design System showcase.
   * Features: Balance cards, recent transactions, quick actions.
   */
  
  import { onMount } from 'svelte';
  import { tokens } from '$lib/design/tokens';
  import GlassCard from '$lib/components/base/GlassCard.svelte';
  import GlassButton from '$lib/components/base/GlassButton.svelte';
  import BalanceCard from '$lib/components/domain/BalanceCard.svelte';
  import TransactionItem from '$lib/components/domain/TransactionItem.svelte';
  import MemberAvatar from '$lib/components/domain/MemberAvatar.svelte';
  import type { Transaction, Member, TransactionDisplay } from '$lib/types';
  
  // Demo data
  const demoMembers: Member[] = [
    { id: 1, name: 'João Silva', email: 'joao@email.com', createdAt: new Date().toISOString(), isActive: true },
    { id: 2, name: 'Maria Santos', email: 'maria@email.com', createdAt: new Date().toISOString(), isActive: true },
  ];
  
  const demoTransactions: TransactionDisplay[] = [
    {
      id: 1,
      description: 'Groceries',
      amountCents: -15000,
      currency: 'BRL',
      transactionType: 'expense',
      status: 'confirmed',
      payerId: 1,
      payeeId: null,
      paymentMethod: 'debit',
      transactionDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      notes: null,
      amountFormatted: '-R$ 150,00',
      isNegative: true,
      payerName: 'João Silva',
    },
    {
      id: 2,
      description: 'Salary',
      amountCents: 50000,
      currency: 'BRL',
      transactionType: 'income',
      status: 'confirmed',
      payerId: 1,
      payeeId: null,
      paymentMethod: 'transfer',
      transactionDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      notes: null,
      amountFormatted: 'R$ 500,00',
      isNegative: false,
      payerName: 'João Silva',
    },
    {
      id: 3,
      description: 'Restaurant',
      amountCents: -8540,
      currency: 'BRL',
      transactionType: 'expense',
      status: 'pending',
      payerId: 2,
      payeeId: null,
      paymentMethod: 'credit',
      transactionDate: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      notes: null,
      amountFormatted: '-R$ 85,40',
      isNegative: true,
      payerName: 'Maria Santos',
    },
  ];
  
  let totalBalance = 1542000; // R$ 15.420,00
  let recentTransactions = $state(demoTransactions);
</script>

<div class="dashboard">
  <!-- Header -->
  <header class="dashboard__header">
    <div class="dashboard__title-section">
      <h1 class="dashboard__title">Continha</h1>
      <p class="dashboard__subtitle">Financial coordination</p>
    </div>
    
    <div class="dashboard__actions">
      <GlassButton variant="ghost" size="sm">
        Settings
      </GlassButton>
      <MemberAvatar member={demoMembers[0]} size="md" showStatus={true} isOnline={true} />
    </div>
  </header>
  
  <!-- Balance Section -->
  <section class="dashboard__balance">
    <BalanceCard 
      title="Available Balance" 
      amount={totalBalance} 
      currency="BRL"
      showTrend={true}
      trend="up"
    />
    
    <div class="dashboard__quick-stats">
      <GlassCard variant="default" padding="lg" class="stat-card">
        <div class="stat-card__label">Members</div>
        <div class="stat-card__value">{demoMembers.length}</div>
      </GlassCard>
      
      <GlassCard variant="default" padding="lg" class="stat-card">
        <div class="stat-card__label">Transactions</div>
        <div class="stat-card__value">{recentTransactions.length}</div>
      </GlassCard>
    </div>
  </section>
  
  <!-- Quick Actions -->
  <section class="dashboard__actions-bar">
    <GlassButton variant="primary" size="md">
      + New Transaction
    </GlassButton>
    <GlassButton variant="secondary" size="md">
      + Add Member
    </GlassButton>
    <GlassButton variant="ghost" size="md">
      View Reports
    </GlassButton>
  </section>
  
  <!-- Recent Transactions -->
  <section class="dashboard__transactions">
    <div class="dashboard__section-header">
      <h2 class="dashboard__section-title">Recent Transactions</h2>
      <GlassButton variant="ghost" size="sm">View All</GlassButton>
    </div>
    
    <div class="dashboard__transaction-list">
      {#each recentTransactions as transaction (transaction.id)}
        <TransactionItem 
          {transaction} 
          members={demoMembers}
          onClick={() => console.log('Clicked transaction:', transaction.id)}
        />
      {/each}
    </div>
  </section>
  
  <!-- Members Section -->
  <section class="dashboard__members">
    <div class="dashboard__section-header">
      <h2 class="dashboard__section-title">Group Members</h2>
      <GlassButton variant="ghost" size="sm">Manage</GlassButton>
    </div>
    
    <div class="dashboard__members-list">
      {#each demoMembers as member (member.id)}
        <GlassCard variant="default" padding="md" class="member-card">
          <div class="member-card__content">
            <MemberAvatar {member} size="lg" />
            <div class="member-card__info">
              <div class="member-card__name">{member.name}</div>
              <div class="member-card__email">{member.email}</div>
            </div>
            <div class="member-card__balance" style="color: {tokens.colors.secondary.teal}">
              R$ {(Math.random() * 1000 + 500).toFixed(2).replace('.', ',')}
            </div>
          </div>
        </GlassCard>
      {/each}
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
  
  .member-card__balance {
    font-family: 'JetBrains Mono', monospace;
    font-size: 18px;
    font-weight: 500;
    white-space: nowrap;
  }
</style>
