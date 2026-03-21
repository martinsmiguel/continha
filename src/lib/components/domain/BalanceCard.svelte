<script lang="ts">
  /**
   * BalanceCard Component
   * 
   * Displays current balance with liquid glass styling.
   * Shows formatted amount with appropriate color (green for positive, coral for negative).
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import GlassCard from '$lib/components/base/GlassCard.svelte';
  
  interface Props {
    title?: string;
    amount: number; // in cents
    currency?: string;
    showTrend?: boolean;
    trend?: 'up' | 'down' | 'neutral';
    class?: string;
  }
  
  let { 
    title = 'Available Balance',
    amount,
    currency = 'BRL',
    showTrend = true,
    trend = 'neutral',
    class: className = ''
  }: Props = $props();
  
  // Format amount as currency
  function formatCurrency(amountCents: number, currencyCode: string): string {
    const value = amountCents / 100;
    const formatter = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formatter.format(value);
  }
  
  // Determine amount color
  function getAmountColor(): string {
    if (amount > 0) {
      return tokens.colors.secondary.teal;
    } else if (amount < 0) {
      return tokens.colors.semantic.danger;
    }
    return tokens.colors.text.primary;
  }
  
  // Get trend icon
  function getTrendIcon(): string {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  }
  
  // Get trend color
  function getTrendColor(): string {
    switch (trend) {
      case 'up':
        return tokens.colors.secondary.teal;
      case 'down':
        return tokens.colors.semantic.danger;
      default:
        return tokens.colors.text.tertiary;
    }
  }
</script>

<GlassCard variant="elevated" padding="lg" class="balance-card {className}">
  <div class="balance-card__content">
    <div class="balance-card__header">
      <span class="balance-card__title">{title}</span>
      {#if showTrend}
        <span 
          class="balance-card__trend"
          style="color: {getTrendColor()}"
        >
          {getTrendIcon()}
        </span>
      {/if}
    </div>
    
    <div 
      class="balance-card__amount"
      style="color: {getAmountColor()}"
    >
      {formatCurrency(amount, currency)}
    </div>
    
    <div class="balance-card__footer">
      <span class="balance-card__currency">{currency}</span>
      <span class="balance-card__label">
        {#if amount >= 0}
          Available
        {:else}
          Overdue
        {/if}
      </span>
    </div>
  </div>
</GlassCard>

<style>
  .balance-card__content {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .balance-card__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .balance-card__title {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.6);
    letter-spacing: 0.02em;
  }
  
  .balance-card__trend {
    font-size: 16px;
    font-weight: 600;
  }
  
  .balance-card__amount {
    font-family: 'JetBrains Mono', monospace;
    font-size: 32px;
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  
  .balance-card__footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 8px;
  }
  
  .balance-card__currency {
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.4);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  .balance-card__label {
    font-size: 12px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.4);
  }
  
  /* Gradient background on hover */
  :global(.balance-card:hover) {
    background: linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(20, 184, 166, 0.08) 100%) !important;
  }
</style>
