<script lang="ts">
/**
 * First Planner Setup Page
 *
 * Onboarding step 2: Create the first planner file.
 * Required before accessing the dashboard.
 *
 * @see docs/adrs/007-onboarding-flow-and-app-state.md
 */

import { goto } from '$app/navigation';
import { browser } from '$app/environment';
import { plannerStore } from '$lib/stores/planner';
import { avatarStore } from '$lib/stores/avatar';
import { membersStore } from '$lib/stores/members';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';

// Form state
let plannerName = $state('');
let loading = $state(false);
let error = $state('');

// Validation
let nameError = $state('');
let isValid = $derived(plannerName.trim().length >= 2);

// Generate filename preview
let filenamePreview = $derived(
  plannerName.trim()
    ? `${plannerName.trim().toLowerCase().replace(/\s+/g, '_')}.planner`
    : 'meu_planner.planner'
);

function validateName(): boolean {
  const trimmed = plannerName.trim();
  if (trimmed.length === 0) {
    nameError = 'Nome é obrigatório';
    return false;
  }
  if (trimmed.length < 2) {
    nameError = 'Nome deve ter pelo menos 2 caracteres';
    return false;
  }
  nameError = '';
  return true;
}

async function handleSubmit() {
  if (!validateName()) return;

  // Access store value using $ prefix
  const selectedAvatar = $avatarStore.selectedAvatar;
  if (!selectedAvatar) {
    error = 'Nenhum perfil selecionado';
    return;
  }

  loading = true;
  error = '';

  try {
        const planner = await plannerStore.create(
            plannerName.trim(),
            selectedAvatar.id,
            selectedAvatar.name,
            selectedAvatar.email || undefined
        );

        if (planner) {
            // Create a member from the avatar
            const memberResult = await membersStore.create({
                name: selectedAvatar.name,
                email: selectedAvatar.email || '',
            });

            if (!memberResult) {
                console.warn('Warning: Failed to create member from avatar');
            }

            // Auto-select the newly created planner
            const success = await plannerStore.select(planner);
            if (success) {
                goto('/');
            } else {
                error = 'Erro ao carregar planner';
            }
        } else {
            error = 'Erro ao criar planner. Tente novamente.';
        }
    } catch (err) {
        error = err instanceof Error ? err.message : 'Erro ao criar planner';
    } finally {
        loading = false;
    }
}

function handleBack() {
  goto('/onboarding/avatar');
}
</script>

<div class="onboarding">
  <div class="onboarding__container">
    <!-- Progress Header -->
    <header class="onboarding__header">
      <div class="onboarding__progress">
        <div class="onboarding__progress-bar">
          <div class="onboarding__progress-fill" style="width: 100%"></div>
        </div>
        <span class="onboarding__progress-text">Passo 2 de 2</span>
      </div>
      <button class="onboarding__back-btn" onclick={handleBack}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
      </button>
    </header>

    <main class="onboarding__content">
      <!-- Title Section -->
      <div class="onboarding__title-section">
        <h1 class="onboarding__title">Crie seu primeiro planner</h1>
        <p class="onboarding__subtitle">Um arquivo para organizar suas finanças</p>
      </div>

      <!-- Form -->
      <GlassCard class="onboarding__form-card">
        <form class="onboarding__form" onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <!-- Name Field -->
          <div class="onboarding__field">
            <label for="plannerName" class="onboarding__label">
              Nome do planner
              <span class="onboarding__required">*</span>
            </label>
            <input
              id="plannerName"
              type="text"
              class="onboarding__input"
              class:onboarding__input--error={nameError}
              placeholder="Ex: Finanças Pessoais"
              bind:value={plannerName}
              oninput={() => { if (nameError) validateName(); }}
              autocomplete="off"
              autofocus
            />
            {#if nameError}
              <span class="onboarding__error">{nameError}</span>
            {/if}
          </div>

          <!-- Filename Preview -->
          <div class="onboarding__filename-preview">
            <span class="onboarding__filename-label">Arquivo:</span>
            <span class="onboarding__filename-value">{filenamePreview}</span>
          </div>

          <!-- Info Box -->
          <div class="onboarding__info-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span>Dica: Crie planners separados para grupos diferentes (casa, trabalho, viagem)</span>
          </div>

          <!-- Error Message -->
          {#if error}
            <div class="onboarding__error-message">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          {/if}

          <!-- Submit Button -->
          <GlassButton
            variant="primary"
            size="lg"
            disabled={!isValid || loading}
            onclick={handleSubmit}
          >
            {#if loading}
              <span class="onboarding__spinner"></span>
              Criando...
            {:else}
              Criar Planner
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            {/if}
          </GlassButton>
        </form>
      </GlassCard>
    </main>
  </div>
</div>

<style>
  .onboarding {
    min-height: 100vh;
    padding: 24px;
    display: flex;
    justify-content: center;
    background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
  }

  .onboarding__container {
    width: 100%;
    max-width: 480px;
    display: flex;
    flex-direction: column;
  }

  /* Header - same as avatar page */
  .onboarding__header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 32px;
    padding-top: 8px;
  }

  .onboarding__progress {
    flex: 1;
  }

  .onboarding__progress-bar {
    height: 4px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
    margin-bottom: 8px;
    overflow: hidden;
  }

  .onboarding__progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #7C3AED 0%, #14B8A6 100%);
    border-radius: 2px;
    transition: width 0.3s ease;
  }

  .onboarding__progress-text {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
  }

  .onboarding__back-btn {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    transition: all 0.3s ease;
    flex-shrink: 0;
  }

  .onboarding__back-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.95);
  }

  /* Content */
  .onboarding__content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  /* Title Section */
  .onboarding__title-section {
    text-align: center;
    margin-bottom: 32px;
  }

  .onboarding__title {
    font-size: 28px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.95);
    margin: 0 0 8px 0;
  }

  .onboarding__subtitle {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }

  /* Form Card */
  .onboarding__form-card {
    padding: 32px;
  }

  .onboarding__form {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* Fields */
  .onboarding__field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .onboarding__label {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .onboarding__required {
    color: #F87171;
  }

  .onboarding__input {
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.95);
    font-size: 16px;
    transition: all 0.3s ease;
    outline: none;
  }

  .onboarding__input::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }

  .onboarding__input:focus {
    border-color: rgba(124, 58, 237, 0.5);
    background: rgba(255, 255, 255, 0.08);
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
  }

  .onboarding__input--error {
    border-color: rgba(248, 113, 113, 0.5);
  }

  .onboarding__input--error:focus {
    border-color: rgba(248, 113, 113, 0.8);
    box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.1);
  }

  .onboarding__error {
    font-size: 12px;
    color: #F87171;
  }

  /* Filename Preview */
  .onboarding__filename-preview {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: rgba(124, 58, 237, 0.05);
    border: 1px solid rgba(124, 58, 237, 0.2);
    border-radius: 10px;
    font-size: 14px;
  }

  .onboarding__filename-label {
    color: rgba(255, 255, 255, 0.5);
  }

  .onboarding__filename-value {
    color: rgba(255, 255, 255, 0.8);
    font-family: 'JetBrains Mono', monospace;
  }

  /* Info Box */
  .onboarding__info-box {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    background: rgba(20, 184, 166, 0.05);
    border: 1px solid rgba(20, 184, 166, 0.2);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.7);
    font-size: 14px;
    line-height: 1.5;
  }

  .onboarding__info-box svg {
    flex-shrink: 0;
    color: #14B8A6;
  }

  /* Error Message */
  .onboarding__error-message {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: rgba(248, 113, 113, 0.1);
    border: 1px solid rgba(248, 113, 113, 0.3);
    border-radius: 10px;
    color: #F87171;
    font-size: 14px;
  }

  /* Loading Spinner */
  .onboarding__spinner {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  :global(.onboarding__form-card) {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    backdrop-filter: blur(20px);
  }
</style>
