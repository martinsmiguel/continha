<script lang="ts">
  /**
   * New Transaction Page
   * 
   * Page for creating a new transaction.
   */
  
import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { membersStore, transactionsStore } from '$lib/stores';
import TransactionForm from '$lib/components/domain/TransactionForm.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';
import type { CreateTransactionRequest, UpdateTransactionRequest } from '$lib/types';

// Load members on mount and create default member if needed
onMount(async () => {
    console.log('Loading members...');
    await membersStore.loadAll();
    console.log('Members loaded:', $membersStore.members);
    
    // If no members exist, create one from current avatar
    if ($membersStore.members.length === 0) {
        console.log('No members found, creating default member...');
        // Get avatar info from localStorage
        const stored = localStorage.getItem('continha_avatars');
        const selectedId = localStorage.getItem('continha_selected_avatar');
        if (stored && selectedId) {
            const avatars = JSON.parse(stored);
            const avatar = avatars.find((a: { id: string }) => a.id === selectedId);
            if (avatar) {
                console.log('Creating member from avatar:', avatar.name);
                await membersStore.create({
                    name: avatar.name,
                    email: avatar.email || '',
                });
                // Reload members
                await membersStore.loadAll();
                console.log('Member created, new members list:', $membersStore.members);
            }
        }
    }
});
  
async function handleSubmit(data: CreateTransactionRequest | UpdateTransactionRequest) {
    // This is a new transaction page, so data is always CreateTransactionRequest
    const createData = data as CreateTransactionRequest;
    const transaction = await transactionsStore.create(createData);
    if (transaction) {
        goto('/transactions');
    }
}
  
  function handleCancel() {
    goto('/transactions');
  }
  
  function goBack() {
    goto('/transactions');
  }
</script>

<div class="new-transaction-page">
  <!-- Header -->
  <header class="page-header">
    <GlassButton variant="ghost" size="sm" onclick={goBack}>
      ← Back
    </GlassButton>
    <h1 class="page-title">New Transaction</h1>
    <div class="spacer" />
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
  
  <!-- Form -->
  <div class="form-container">
    <TransactionForm
      members={$membersStore.members}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  </div>
</div>

<style>
  .new-transaction-page {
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
