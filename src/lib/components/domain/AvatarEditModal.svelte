<script lang="ts">
/**
 * AvatarEditModal Component
 *
 * Modal for editing avatar profile information.
 * Allows editing name, email, color, and image.
 */

import { createEventDispatcher } from 'svelte';
import type { Avatar } from '$lib/types';

export let isOpen = false;
export let avatar: Avatar | null = null;

const dispatch = createEventDispatcher<{
  save: { id: string; name: string; email: string | null; color: string };
  close: void;
}>();

// Form state
let name = '';
let email = '';
let selectedColor = '#7C3AED';
let loading = false;

// Reset form when avatar changes
$: if (avatar && isOpen) {
  name = avatar.name;
  email = avatar.email || '';
  selectedColor = avatar.color;
}

const colorOptions = [
  '#7C3AED', '#14B8A6', '#F87171', '#60A5FA',
  '#FBBF24', '#A78BFA', '#34D399', '#F472B6',
];

function getInitials(nameStr: string): string {
  return nameStr
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function handleClose() {
  dispatch('close');
}

function handleSave() {
  if (!avatar || name.trim().length < 2) return;
  
  dispatch('save', {
    id: avatar.id,
    name: name.trim(),
    email: email.trim() || null,
    color: selectedColor,
  });
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    handleClose();
  }
}
</script>

{#if isOpen && avatar}
  <div class="modal-overlay" on:click={handleClose} on:keydown={handleKeydown}>
    <div class="modal-content" on:click|stopPropagation role="dialog" aria-modal="true">
      <header class="modal-header">
        <h2>Editar Perfil</h2>
        <button class="close-btn" on:click={handleClose} aria-label="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </header>

      <div class="modal-body">
        <!-- Avatar Preview -->
        <div class="preview-section">
          <div class="avatar-preview" style="background-color: {selectedColor};">
            <span class="avatar-initials">{getInitials(name || avatar.name)}</span>
          </div>
        </div>

        <!-- Form -->
        <div class="form-group">
          <label for="edit-name">Nome *</label>
          <input
            id="edit-name"
            type="text"
            bind:value={name}
            placeholder="Seu nome"
            minlength="2"
            required
          />
        </div>

        <div class="form-group">
          <label for="edit-email">Email</label>
          <input
            id="edit-email"
            type="email"
            bind:value={email}
            placeholder="seu@email.com"
          />
        </div>

        <div class="form-group">
          <label>Cor do avatar</label>
          <div class="color-grid">
            {#each colorOptions as color}
              <button
                type="button"
                class="color-btn"
                class:selected={selectedColor === color}
                style="background-color: {color};"
                on:click={() => selectedColor = color}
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
      </div>

      <footer class="modal-footer">
        <button class="btn-secondary" on:click={handleClose}>
          Cancelar
        </button>
        <button 
          class="btn-primary" 
          on:click={handleSave}
          disabled={name.trim().length < 2}
        >
          Salvar Alterações
        </button>
      </footer>
    </div>
  </div>
{/if}

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 24px;
  }

  .modal-content {
    background: rgba(30, 30, 40, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    width: 100%;
    max-width: 420px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px 24px 0;
    margin-bottom: 24px;
  }

  .modal-header h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
  }

  .close-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.6);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.9);
  }

  .modal-body {
    padding: 0 24px;
  }

  .preview-section {
    display: flex;
    justify-content: center;
    margin-bottom: 24px;
  }

  .avatar-preview {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }

  .avatar-initials {
    font-size: 32px;
    font-weight: 600;
    color: white;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.8);
  }

  .form-group input {
    width: 100%;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.95);
    font-size: 15px;
    transition: all 0.3s ease;
    box-sizing: border-box;
  }

  .form-group input:focus {
    outline: none;
    border-color: rgba(124, 58, 237, 0.5);
    background: rgba(255, 255, 255, 0.08);
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
  }

  .form-group input::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }

  .color-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .color-btn {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 10px;
    border: 2px solid transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .color-btn:hover {
    transform: scale(1.05);
  }

  .color-btn.selected {
    border-color: white;
    box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.5);
  }

  .modal-footer {
    display: flex;
    gap: 12px;
    padding: 24px;
    margin-top: 8px;
  }

  .btn-secondary,
  .btn-primary {
    flex: 1;
    padding: 12px 24px;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
  }

  .btn-secondary:hover {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.9);
  }

  .btn-primary {
    background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);
    border: none;
    color: white;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
  }

  .btn-primary:hover:not(:disabled) {
    background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(124, 58, 237, 0.4);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
