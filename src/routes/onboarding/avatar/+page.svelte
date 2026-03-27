<script lang="ts">
/**
 * First Avatar Setup Page
 *
 * Onboarding step 1: Create the first user avatar.
 * Required before accessing the dashboard.
 *
 * @see docs/adrs/007-onboarding-flow-and-app-state.md
 */

import { goto } from '$app/navigation';
import { avatarStore, type AppState } from '$lib/stores';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';

// Form state
let name = $state('');
let email = $state('');
let selectedColor = $state(generateRandomColor());
let loading = $state(false);
let error = $state('');

// Validation
let nameError = $state('');
let isValid = $derived(name.trim().length >= 2);

function generateRandomColor(): string {
  const colors = [
    '#7C3AED', // violet
    '#14B8A6', // teal
    '#F87171', // coral
    '#60A5FA', // blue
    '#FBBF24', // yellow
    '#A78BFA', // purple
    '#34D399', // green
    '#F472B6', // pink
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

function validateName(): boolean {
  const trimmed = name.trim();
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

function getInitials(nameStr: string): string {
  return nameStr
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

async function handleSubmit() {
  if (!validateName()) return;

  loading = true;
  error = '';

  try {
    const avatar = await avatarStore.create({
      name: name.trim(),
      email: email.trim() || undefined,
      color: selectedColor,
    });

		if (avatar) {
			// Auto-select the newly created avatar
			avatarStore.select(avatar);
			// ADR-009: Vai para tela de decisao em vez de forcar criacao de planner
			goto('/onboarding/decision');
		} else {
      error = 'Erro ao criar perfil. Tente novamente.';
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'Erro ao criar perfil';
  } finally {
    loading = false;
  }
}

function handleBack() {
  goto('/welcome');
}

const colorOptions = [
  '#7C3AED', '#14B8A6', '#F87171', '#60A5FA',
  '#FBBF24', '#A78BFA', '#34D399', '#F472B6',
];
</script>

<div class="onboarding">
  <div class="onboarding__container">
    <!-- Progress Header -->
    <header class="onboarding__header">
      <div class="onboarding__progress">
        <div class="onboarding__progress-bar">
          <div class="onboarding__progress-fill" style="width: 50%"></div>
        </div>
        <span class="onboarding__progress-text">Passo 1 de 2</span>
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
        <h1 class="onboarding__title">Quem vai usar o Continha?</h1>
        <p class="onboarding__subtitle">Crie seu perfil para começar</p>
      </div>

      <!-- Avatar Preview -->
      <div class="onboarding__preview">
        <div 
          class="onboarding__avatar-preview"
          style="background-color: {name ? selectedColor : '#333'};"
        >
          <span class="onboarding__avatar-initials">
            {name ? getInitials(name) : '?'}
          </span>
        </div>
      </div>

      <!-- Form -->
      <GlassCard class="onboarding__form-card">
        <form class="onboarding__form" onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <!-- Name Field -->
          <div class="onboarding__field">
            <label for="name" class="onboarding__label">
              Nome
              <span class="onboarding__required">*</span>
            </label>
            <input
              id="name"
              type="text"
              class="onboarding__input"
              class:onboarding__input--error={nameError}
              placeholder="Ex: João Silva"
              bind:value={name}
              oninput={() => { if (nameError) validateName(); }}
              autocomplete="name"
              autofocus
            />
            {#if nameError}
              <span class="onboarding__error">{nameError}</span>
            {/if}
          </div>

          <!-- Email Field -->
          <div class="onboarding__field">
            <label for="email" class="onboarding__label">
              Email
              <span class="onboarding__optional">(opcional)</span>
            </label>
            <input
              id="email"
              type="email"
              class="onboarding__input"
              placeholder="Ex: joao@email.com"
              bind:value={email}
              autocomplete="email"
            />
          </div>

          <!-- Color Picker -->
          <div class="onboarding__field">
            <label class="onboarding__label">Cor do avatar</label>
            <div class="onboarding__color-grid">
              {#each colorOptions as color}
                <button
                  type="button"
                  class="onboarding__color-btn"
                  class:onboarding__color-btn--selected={selectedColor === color}
                  style="background-color: {color};"
                  onclick={() => selectedColor = color}
                  aria-label="Selecionar cor"
                >
                  {#if selectedColor === color}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
                      <polyline points="20,6 9,17 4,12"/>
                    </svg>
                  {/if}
                </button>
              {/each}
            </div>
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
              Criar Perfil
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            {/if}
          </GlassButton>

          <p class="onboarding__helper">
            Você pode criar mais perfis depois
          </p>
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

  /* Header */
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
    margin-bottom: 24px;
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

  /* Avatar Preview */
  .onboarding__preview {
    display: flex;
    justify-content: center;
    margin-bottom: 32px;
  }

  .onboarding__avatar-preview {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.3),
      inset 0 2px 4px rgba(255, 255, 255, 0.1);
    transition: all 0.3s ease;
  }

  .onboarding__avatar-initials {
    font-size: 48px;
    font-weight: 700;
    color: white;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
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

  .onboarding__optional {
    color: rgba(255, 255, 255, 0.4);
    font-weight: 400;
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

  /* Color Grid */
  .onboarding__color-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .onboarding__color-btn {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 10px;
    border: 2px solid transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    position: relative;
  }

  .onboarding__color-btn:hover {
    transform: scale(1.05);
  }

  .onboarding__color-btn--selected {
    border-color: white;
    box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.5);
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

  /* Helper Text */
  .onboarding__helper {
    text-align: center;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);
    margin: 0;
  }

  :global(.onboarding__form-card) {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    backdrop-filter: blur(20px);
  }
</style>
