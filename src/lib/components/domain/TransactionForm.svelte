<script lang="ts">
  /**
   * TransactionForm Component
   * 
   * Form for creating and editing transactions.
   * Follows Liquid Glass Design System.
   */
  
  import { tokens } from '$lib/design/tokens';
  import GlassCard from '$lib/components/base/GlassCard.svelte';
  import GlassButton from '$lib/components/base/GlassButton.svelte';
  import GlassInput from '$lib/components/base/GlassInput.svelte';
  import type { Transaction, Member, CreateTransactionRequest, UpdateTransactionRequest } from '$lib/types';
  
  interface Props {
    transaction?: Transaction | null;
    members: Member[];
    onSubmit?: (data: CreateTransactionRequest | UpdateTransactionRequest) => void;
    onCancel?: () => void;
    class?: string;
    id?: string;
  }
  
  let { 
    transaction = null,
    members,
    onSubmit,
    onCancel,
    class: className = '',
    id = ''
  }: Props = $props();
  
  // Form state
  let description = $state(transaction?.description ?? '');
  let amount = $state(transaction ? (transaction.amountCents / 100).toString() : '');
  let transactionType = $state<Transaction['transactionType']>(transaction?.transactionType ?? 'expense');
  let status = $state<Transaction['status']>(transaction?.status ?? 'pending');
  let payerId = $state<string>(transaction?.payerId?.toString() ?? '');
  let payeeId = $state<string>(transaction?.payeeId?.toString() ?? '');
  let paymentMethod = $state<Transaction['paymentMethod']>(transaction?.paymentMethod ?? 'debit');
  let transactionDate = $state(transaction?.transactionDate ?? new Date().toISOString().split('T')[0]);
  let notes = $state(transaction?.notes ?? '');
  
  // Validation
  let errors = $state<Record<string, string>>({});
  
  function validate(): boolean {
    errors = {};
    
    if (!description.trim()) {
      errors.description = 'Description is required';
    }
    
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      errors.amount = 'Amount must be greater than 0';
    }
    
    if (!payerId) {
      errors.payerId = 'Payer is required';
    }
    
    if (transactionType === 'transfer' && !payeeId) {
      errors.payeeId = 'Payee is required for transfers';
    }
    
    if (transactionType === 'transfer' && payerId === payeeId) {
      errors.payeeId = 'Cannot transfer to same member';
    }
    
    return Object.keys(errors).length === 0;
  }
  
  function handleSubmit() {
    if (!validate()) return;
    
    const amountCents = Math.round(parseFloat(amount) * 100);
    
    if (transaction) {
      // Update existing
      const updateData: UpdateTransactionRequest = {
        id: transaction.id,
        description: description.trim() || undefined,
        amountCents: amountCents || undefined,
        payerId: parseInt(payerId) || undefined,
        payeeId: payeeId ? parseInt(payeeId) : null,
        paymentMethod: paymentMethod || null,
        transactionDate: transactionDate || undefined,
        notes: notes.trim() || null,
      };
      onSubmit?.(updateData);
    } else {
      // Create new
      const createData: CreateTransactionRequest = {
        description: description.trim(),
        amountCents,
        transactionType,
        payerId: parseInt(payerId),
        payeeId: transactionType === 'transfer' ? parseInt(payeeId) : undefined,
        paymentMethod: paymentMethod || undefined,
        transactionDate,
        createdBy: 'user',
        notes: notes.trim() || undefined,
      };
      onSubmit?.(createData);
    }
  }
  
  function handleCancel() {
    onCancel?.();
  }
  
  // Check if it's transfer mode
  const isTransfer = $derived(transactionType === 'transfer');
</script>

<GlassCard {id} variant="elevated" padding="lg" class="transaction-form {className}">
  <form class="transaction-form__content" onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
    <h2 class="transaction-form__title">
      {transaction ? 'Edit Transaction' : 'New Transaction'}
    </h2>
    
    <!-- Description -->
    <div class="form-group">
      <label class="form-label" for="description">Description</label>
      <GlassInput
        id="description"
        bind:value={description}
        placeholder="Enter transaction description..."
        variant={errors.description ? 'error' : 'default'}
      />
      {#if errors.description}
        <span class="form-error">{errors.description}</span>
      {/if}
    </div>
    
    <!-- Amount and Type -->
    <div class="form-row">
      <div class="form-group form-group--half">
        <label class="form-label" for="amount">Amount (R$)</label>
        <GlassInput
          id="amount"
          type="number"
          bind:value={amount}
          placeholder="0.00"
          step="0.01"
          min="0.01"
          variant={errors.amount ? 'error' : 'default'}
        />
        {#if errors.amount}
          <span class="form-error">{errors.amount}</span>
        {/if}
      </div>
      
      <div class="form-group form-group--half">
        <label class="form-label">Type</label>
        <div class="type-selector">
          {#each ['expense', 'income', 'transfer'] as type}
            <button
              type="button"
              class="type-button"
              class:type-button--active={transactionType === type}
              class:type-button--expense={type === 'expense'}
              class:type-button--income={type === 'income'}
              class:type-button--transfer={type === 'transfer'}
              onclick={() => transactionType = type as Transaction['transactionType']}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          {/each}
        </div>
      </div>
    </div>
    
    <!-- Payer -->
    <div class="form-group">
      <label class="form-label" for="payer">{isTransfer ? 'From' : 'Payer'}</label>
      <select
        id="payer"
        bind:value={payerId}
        class="form-select"
        class:form-select--error={errors.payerId}
      >
        <option value="">Select member...</option>
        {#each members as member}
          <option value={member.id}>{member.name}</option>
        {/each}
      </select>
      {#if errors.payerId}
        <span class="form-error">{errors.payerId}</span>
      {/if}
    </div>
    
    <!-- Payee (only for transfers) -->
    {#if isTransfer}
      <div class="form-group">
        <label class="form-label" for="payee">To</label>
        <select
          id="payee"
          bind:value={payeeId}
          class="form-select"
          class:form-select--error={errors.payeeId}
        >
          <option value="">Select member...</option>
          {#each members.filter(m => m.id.toString() !== payerId) as member}
            <option value={member.id}>{member.name}</option>
          {/each}
        </select>
        {#if errors.payeeId}
          <span class="form-error">{errors.payeeId}</span>
        {/if}
      </div>
    {/if}
    
    <!-- Payment Method and Date -->
    <div class="form-row">
      <div class="form-group form-group--half">
        <label class="form-label" for="paymentMethod">Payment Method</label>
        <select id="paymentMethod" bind:value={paymentMethod} class="form-select">
          <option value="cash">Cash</option>
          <option value="debit">Debit</option>
          <option value="credit">Credit</option>
          <option value="transfer">Transfer</option>
          <option value="other">Other</option>
        </select>
      </div>
      
      <div class="form-group form-group--half">
        <label class="form-label" for="transactionDate">Date</label>
        <input
          id="transactionDate"
          type="date"
          bind:value={transactionDate}
          class="form-select"
        />
      </div>
    </div>
    
    <!-- Status -->
    <div class="form-group">
      <label class="form-label">Status</label>
      <div class="status-selector">
        {#each ['pending', 'confirmed'] as s}
          <button
            type="button"
            class="status-button"
            class:status-button--active={status === s}
            class:status-button--pending={s === 'pending'}
            class:status-button--confirmed={s === 'confirmed'}
            onclick={() => status = s as Transaction['status']}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        {/each}
      </div>
    </div>
    
    <!-- Notes -->
    <div class="form-group">
      <label class="form-label" for="notes">Notes (optional)</label>
      <textarea
        id="notes"
        bind:value={notes}
        placeholder="Add any additional notes..."
        class="form-textarea"
        rows="3"
      />
    </div>
    
    <!-- Actions -->
    <div class="form-actions">
      <GlassButton variant="ghost" type="button" onclick={handleCancel}>
        Cancel
      </GlassButton>
      <GlassButton variant="primary" type="submit">
        {transaction ? 'Update' : 'Create'} Transaction
      </GlassButton>
    </div>
  </form>
</GlassCard>

<style>
  .transaction-form__content {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .transaction-form__title {
    font-size: 20px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    margin: 0 0 8px 0;
  }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .form-group--half {
    flex: 1;
  }
  
  .form-row {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
  
  .form-label {
    font-size: 12px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.6);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  .form-error {
    font-size: 12px;
    color: #F87171;
    margin-top: -4px;
  }
  
  /* Type Selector */
  .type-selector {
    display: flex;
    gap: 8px;
  }
  
  .type-button {
    flex: 1;
    padding: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .type-button:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
  }
  
  .type-button--active {
    border-color: transparent;
  }
  
  .type-button--active.type-button--expense {
    background: #F87171;
    color: white;
  }
  
  .type-button--active.type-button--income {
    background: #14B8A6;
    color: white;
  }
  
  .type-button--active.type-button--transfer {
    background: #7C3AED;
    color: white;
  }
  
  /* Status Selector */
  .status-selector {
    display: flex;
    gap: 8px;
  }
  
  .status-button {
    flex: 1;
    padding: 10px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .status-button:hover {
    background: rgba(255, 255, 255, 0.08);
  }
  
  .status-button--active {
    border-color: transparent;
  }
  
  .status-button--active.status-button--pending {
    background: #FBBF24;
    color: #0A0A0F;
  }
  
  .status-button--active.status-button--confirmed {
    background: #14B8A6;
    color: white;
  }
  
  /* Select Input */
  .form-select {
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.95);
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
    outline: none;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23ffffff99' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }
  
  .form-select:hover {
    border-color: rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.08);
  }
  
  .form-select:focus {
    border-color: rgba(124, 58, 237, 0.5);
    box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.2);
  }
  
  .form-select--error {
    border-color: rgba(248, 113, 113, 0.5);
  }
  
  .form-select option {
    background: #0A0A0F;
    color: rgba(255, 255, 255, 0.95);
  }
  
  /* Textarea */
  .form-textarea {
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.95);
    font-size: 14px;
    font-family: inherit;
    resize: vertical;
    outline: none;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .form-textarea::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }
  
  .form-textarea:hover {
    border-color: rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.08);
  }
  
  .form-textarea:focus {
    border-color: rgba(124, 58, 237, 0.5);
    box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.2);
  }
  
  /* Actions */
  .form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }
</style>
