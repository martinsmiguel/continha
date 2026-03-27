<script lang="ts">
/**
 * Launcher Page
 *
 * Avatar selection screen - entry point of the app.
 * Analogous to character selection in games.
 */

import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { avatarStore, activeAvatars } from '$lib/stores';
import AvatarSelector from '$lib/components/domain/AvatarSelector.svelte';
import AvatarEditModal from '$lib/components/domain/AvatarEditModal.svelte';

// Modal state
let editingAvatar: typeof $avatarStore.avatars[0] | null = null;
let isEditModalOpen = false;

// Load avatars on mount
onMount(() => {
	avatarStore.loadAll();
});

async function handleSelectAvatar(avatar: typeof $avatarStore.avatars[0]) {
	// Seleciona avatar e navega para menu
	avatarStore.select(avatar);
	goto('/menu');
}

function handleCreateAvatar() {
  // Navigate to onboarding to create new avatar
  goto('/onboarding/avatar');
}

function handleEditAvatar(avatar: typeof $avatarStore.avatars[0]) {
  // Open edit modal
  editingAvatar = avatar;
  isEditModalOpen = true;
}

function handleCloseEditModal() {
  editingAvatar = null;
  isEditModalOpen = false;
}

async function handleSaveAvatar(event: { detail: { id: string; name: string; email: string | null; color: string } }) {
  const { id, name, email, color } = event.detail;
  
  const success = await avatarStore.update({
    id,
    name,
    email,
    color,
  });
  
  if (success) {
    handleCloseEditModal();
  } else {
    alert('Erro ao atualizar perfil. Tente novamente.');
  }
}

function handleDeleteAvatar(avatar: typeof $avatarStore.avatars[0]) {
  // TODO: Open delete confirmation modal
  console.log('Delete avatar:', avatar);
}

function handleArchiveAvatar(avatar: typeof $avatarStore.avatars[0]) {
  // Archive the avatar (soft delete)
  if (confirm(`Arquivar o perfil "${avatar.name}"?\n\nO perfil será ocultado mas poderá ser restaurado depois.`)) {
    avatarStore.archive(avatar.id);
  }
}
</script>

<div class="launcher">
    <div class="launcher__container">
        <header class="launcher__header">
            <h1 class="launcher__title">Continha</h1>
            <p class="launcher__subtitle">Selecione seu perfil</p>
        </header>

        <main class="launcher__content">
            {#if $avatarStore.loading}
                <div class="launcher__loading">
                    <div class="loading-spinner"></div>
                    <p>Carregando perfis...</p>
                </div>
            {:else if $avatarStore.avatars.length === 0}
                <div class="launcher__empty">
                    <div class="empty-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                        </svg>
                    </div>
                    <h2 class="empty-title">Nenhum perfil encontrado</h2>
                    <p class="empty-text">Crie seu primeiro perfil para começar</p>
                    <button class="launcher__create-btn" onclick={handleCreateAvatar}>
                        Criar Perfil
                    </button>
                </div>
{:else}
            <AvatarSelector
                avatars={$activeAvatars}
                selectedId={$avatarStore.selectedAvatar?.id || null}
                onSelect={handleSelectAvatar}
                onCreate={handleCreateAvatar}
                onEdit={handleEditAvatar}
                onArchive={handleArchiveAvatar}
            />
        {/if}
    </main>

    <!-- Edit Avatar Modal -->
    <AvatarEditModal
        isOpen={isEditModalOpen}
        avatar={editingAvatar}
        on:save={handleSaveAvatar}
        on:close={handleCloseEditModal}
    />

        <footer class="launcher__footer">
            <button class="launcher__settings-btn" onclick={() => console.log('Settings')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
                Configurações
            </button>
        </footer>
    </div>
</div>

<style>
    .launcher {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
        position: relative;
        overflow: hidden;
    }

    .launcher::before {
        content: '';
        position: fixed;
        top: -50%;
        left: -20%;
        width: 80%;
        height: 100%;
        background: radial-gradient(ellipse, rgba(124, 58, 237, 0.08) 0%, transparent 70%);
        pointer-events: none;
        z-index: 0;
    }

    .launcher::after {
        content: '';
        position: fixed;
        bottom: -50%;
        right: -20%;
        width: 80%;
        height: 100%;
        background: radial-gradient(ellipse, rgba(20, 184, 166, 0.08) 0%, transparent 70%);
        pointer-events: none;
        z-index: 0;
    }

    .launcher__container {
        width: 100%;
        max-width: 900px;
        position: relative;
        z-index: 1;
    }

    .launcher__header {
        text-align: center;
        margin-bottom: 48px;
    }

    .launcher__title {
        font-size: 48px;
        font-weight: 700;
        margin: 0 0 8px 0;
        background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }

    .launcher__subtitle {
        font-size: 18px;
        color: rgba(255, 255, 255, 0.6);
        margin: 0;
    }

    .launcher__content {
        margin-bottom: 32px;
    }

    .launcher__loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 48px;
        color: rgba(255, 255, 255, 0.6);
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
        to { transform: rotate(360deg); }
    }

    .launcher__empty {
        text-align: center;
        padding: 48px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        backdrop-filter: blur(20px);
    }

    .empty-icon {
        color: rgba(255, 255, 255, 0.3);
        margin-bottom: 24px;
    }

    .empty-title {
        font-size: 24px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.9);
        margin: 0 0 8px 0;
    }

    .empty-text {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.5);
        margin: 0 0 24px 0;
    }

    .launcher__create-btn {
        padding: 12px 32px;
        background: #7C3AED;
        border: none;
        border-radius: 12px;
        color: white;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .launcher__create-btn:hover {
        background: #8B5CF6;
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
    }

    .launcher__footer {
        text-align: center;
    }

    .launcher__settings-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 20px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: rgba(255, 255, 255, 0.6);
        font-size: 14px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .launcher__settings-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.2);
        color: rgba(255, 255, 255, 0.9);
    }
</style>
