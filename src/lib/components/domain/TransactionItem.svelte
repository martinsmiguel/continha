<script lang="ts">
  /**
   * TransactionItem Component
   * 
   * Transaction list item styled like Apple Wallet cards.
   * Shows icon, description, date, and amount.
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import GlassCard from '$lib/components/base/GlassCard.svelte';
  import type { Transaction, TransactionDisplay, Member } from '$lib/types';
  
  interface Props {
    transaction: TransactionDisplay | Transaction;
    members?: Member[];
    onClick?: (transaction: Transaction) => void;
    class?: string;
  }
  
  let { 
    transaction,
    members = [],
    onClick,
    class: className = ''
  }: Props = $props();
  
  // Get icon based on transaction type (using text instead of emojis per G-STYLE-01)
  function getIcon(): string {
    switch (transaction.transactionType) {
      case 'expense':
        return 'EX';
      case 'income':
        return 'IN';
      case 'transfer':
        return 'TR';
      default:
        return 'TX';
    }
  }
  
  // Get icon background color
  function getIconBgColor(): string {
    switch (transaction.transactionType) {
      case 'expense':
        return tokens.colors.semantic.danger;
      case 'income':
        return tokens.colors.secondary.teal;
      case 'transfer':
        return tokens.colors.primary.violet;
      default:
        return tokens.colors.text.secondary;
    }
  }
  
  // Format amount as currency
  function formatAmount(amountCents: number): string {
    const value = amountCents / 100;
    const formatter = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formatter.format(value);
  }
  
  // Format date
  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
  }
  
  // Determine if amount is negative
  function isNegative(): boolean {
    return transaction.amountCents < 0 || 
           (transaction.transactionType === 'expense' && transaction.status === 'confirmed');
  }
  
  // Get amount display
  function getAmountDisplay(): { text: string; color: string } {
    const formatted = formatAmount(transaction.amountCents);
    const negative = isNegative();
    
    return {
      text: negative ? `-${formatted}` : formatted,
      color: negative ? tokens.colors.semantic.danger : tokens.colors.secondary.teal,
    };
  }
  
  // Get payer name
  function getPayerName(): string {
    if ('payerName' in transaction && transaction.payerName) {
      return transaction.payerName;
    }
    const member = members.find(m => m.id === transaction.payerId);
    return member?.name || 'Unknown';
  }
  
  function handleClick() {
    if (onClick) {
      onClick(transaction as Transaction);
    }
  }
</script>

<GlassCard 
  variant="default" 
  padding="md" 
  hover={true}
  clickable={!!onClick}
  class="transaction-item {className}"
  onClick={handleClick}
>
  <div class="transaction-item__content">
    <div 
      class="transaction-item__icon"
      style="background: {getIconBgColor()}"
    >
      {getIcon()}
    </div>
    
    <div class="transaction-item__info">
      <div class="transaction-item__description">
        {transaction.description}
      </div>
      <div class="transaction-item__meta">
        <span class="transaction-item__date">{formatDate(transaction.transactionDate)}</span>
        <span class="transaction-item__dot">•</span>
        <span class="transaction-item__member">{getPayerName()}</span>
        {#if transaction.status === 'pending'}
          <span class="transaction-item__dot">•</span>
          <span class="transaction-item__status">Pending</span>
        {/if}
      </div>
    </div>
    
    <div 
      class="transaction-item__amount"
      style="color: {getAmountDisplay().color}"
    >
      {getAmountDisplay().text}
    </div>
  </div>
</GlassCard>

<style>
  .transaction-item__content {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .transaction-item__icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
  }
  
  .transaction-item__info {
    flex: 1;
    min-width: 0;
  }
  
  .transaction-item__description {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.95);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .transaction-item__meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
  }
  
  .transaction-item__date,
  .transaction-item__member,
  .transaction-item__status {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
  }
  
  .transaction-item__status {
    color: rgba(251, 191, 36, 0.8);
    font-weight: 500;
  }
  
  .transaction-item__dot {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.3);
  }
  
  .transaction-item__amount {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  
  /* Hover state enhancement */
  :global(.transaction-item:hover) {
    background: rgba(255, 255, 255, 0.08) !important;
  }
</style>
