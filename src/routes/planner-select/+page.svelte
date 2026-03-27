<script lang="ts">
/**
 * Planner Selection Page
 *
 * Save file selection screen - choose which planner to open.
 * Analogous to save file selection in games.
 */

import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { avatarStore, plannerStore } from '$lib/stores';
import PlannerCard from '$lib/components/domain/PlannerCard.svelte';

// Load data on mount
onMount(async () => {
    // If no avatar selected, go back to launcher
    if (!$avatarStore.selectedAvatar) {
        goto('/launcher');
        return;
    }

    // Load planners for this avatar
    await plannerStore.loadByAvatar($avatarStore.selectedAvatar.id);
});

async function handleSelectPlanner(planner: typeof $plannerStore.planners[0]) {
    const success = await plannerStore.select(planner);
    if (success) {
        goto('/');
    }
}

async function handleCreatePlanner() {
    if (!$avatarStore.selectedAvatar) {
        alert('Erro: Nenhum avatar selecionado');
        return;
    }

    const name = prompt('Nome do novo planner:');

    if (!name || !name.trim()) {
        return;
    }

    try {
        const planner = await plannerStore.create(
            name.trim(),
            $avatarStore.selectedAvatar.id,
            $avatarStore.selectedAvatar.name,
            $avatarStore.selectedAvatar.email || undefined
        );

        if (planner) {
            // Auto-select the newly created planner
            const success = await plannerStore.select(planner);

            if (success) {
                goto('/');
            } else {
                alert('Erro ao selecionar o planner criado');
            }
        } else {
            alert('Erro ao criar planner. Tente novamente.');
        }
    } catch (error) {
        alert('Erro ao criar planner: ' + (error instanceof Error ? error.message : 'Erro desconhecido'));
    }
}

function handleDeletePlanner(planner: typeof $plannerStore.planners[0]) {
    if (confirm(`Excluir "${planner.name}" permanentemente?`)) {
        plannerStore.delete(planner.id);
    }
}

function handleExportPlanner(planner: typeof $plannerStore.planners[0]) {
    // TODO: Implement export to .planner file
    console.log('Export planner:', planner);
}

function handleBack() {
    // Volta para o menu mantendo o avatar selecionado
    goto('/menu');
}

function handleSwitchProfile() {
    // Desseleciona avatar e vai para launcher
    avatarStore.select(null);
    goto('/launcher');
}
</script>

<div class="planner-select">
    <div class="planner-select__container">
        <header class="planner-select__header">
            <button class="planner-select__back-btn" onclick={handleBack}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Voltar
            </button>

            <div class="planner-select__avatar-info">
                {#if $avatarStore.selectedAvatar}
                    <div
                        class="planner-select__avatar-preview"
                        style="background-color: {$avatarStore.selectedAvatar.color};"
                    >
                        <span>{$avatarStore.selectedAvatar.initials}</span>
                    </div>
                    <div>
                        <h1 class="planner-select__title">Escolha um Planner</h1>
                        <p class="planner-select__subtitle">{$avatarStore.selectedAvatar.name}</p>
                    </div>
                {:else}
                    <h1 class="planner-select__title">Escolha um Planner</h1>
                {/if}
            </div>

            <div class="planner-select__actions">
                <button class="planner-select__back-btn" onclick={handleSwitchProfile}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M15 18l-6-6 6-6"/>
                    </svg>
                    Trocar Perfil
                </button>
                <button class="planner-select__import-btn" onclick={() => console.log('Import')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="17,8 12,3 7,8"/>
                        <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    Importar
                </button>
            </div>
        </header>

        <main class="planner-select__content">
            {#if $plannerStore.loading}
                <div class="planner-select__loading">
                    <div class="loading-spinner"></div>
                    <p>Carregando planners...</p>
                </div>
            {:else if $plannerStore.planners.length === 0}
                <div class="planner-select__empty">
                    <div class="empty-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14,2 14,8 20,8"/>
                            <line x1="16" y1="13" x2="8" y2="13"/>
                            <line x1="16" y1="17" x2="8" y2="17"/>
                            <polyline points="10,9 9,9 8,9"/>
                        </svg>
                    </div>
                    <h2 class="empty-title">Nenhum planner encontrado</h2>
                    <p class="empty-text">Crie seu primeiro planner ou importe um existente</p>
                    <button class="planner-select__create-btn" onclick={handleCreatePlanner}>
                        Criar Planner
                    </button>
                </div>
            {:else}
                <div class="planner-select__list">
                    {#each $plannerStore.planners as planner (planner.id)}
                        <PlannerCard
                            {planner}
                            onSelect={handleSelectPlanner}
                            onDelete={handleDeletePlanner}
                            onExport={handleExportPlanner}
                            isLoading={$plannerStore.selectedPlanner?.id === planner.id && $plannerStore.loading}
                        />
                    {/each}

                    <!-- Create New -->
                    <div
                        class="planner-select__create-card"
                        onclick={handleCreatePlanner}
                        role="button"
                        tabindex="0"
                        onkeydown={(e) => e.key === 'Enter' && handleCreatePlanner()}
                    >
                        <div class="create-card__icon">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                        </div>
                        <div class="create-card__text">
                            <span class="create-card__title">Novo Planner</span>
                            <span class="create-card__subtitle">Criar novo arquivo</span>
                        </div>
                    </div>
                </div>
            {/if}
        </main>
    </div>
</div>

<style>
    .planner-select {
        min-height: 100vh;
        padding: 24px;
        background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
        position: relative;
    }

    .planner-select::before {
        content: '';
        position: fixed;
        top: -30%;
        left: -10%;
        width: 60%;
        height: 60%;
        background: radial-gradient(circle, rgba(124, 58, 237, 0.1) 0%, transparent 70%);
        pointer-events: none;
        z-index: 0;
    }

    .planner-select::after {
        content: '';
        position: fixed;
        bottom: -20%;
        right: -10%;
        width: 50%;
        height: 50%;
        background: radial-gradient(circle, rgba(20, 184, 166, 0.08) 0%, transparent 70%);
        pointer-events: none;
        z-index: 0;
    }

    .planner-select__container {
        max-width: 1200px;
        margin: 0 auto;
        position: relative;
        z-index: 1;
    }

    .planner-select__header {
        display: flex;
        align-items: center;
        gap: 24px;
        margin-bottom: 32px;
        padding-bottom: 24px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .planner-select__back-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .planner-select__back-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.2);
        color: rgba(255, 255, 255, 0.95);
    }

    .planner-select__avatar-info {
        display: flex;
        align-items: center;
        gap: 16px;
        flex: 1;
    }

    .planner-select__avatar-preview {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        font-weight: 700;
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }

    .planner-select__title {
        font-size: 24px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.95);
        margin: 0 0 4px 0;
    }

    .planner-select__subtitle {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
        margin: 0;
    }

    .planner-select__actions {
        display: flex;
        gap: 12px;
    }

    .planner-select__import-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .planner-select__import-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.2);
        color: rgba(255, 255, 255, 0.95);
    }

    .planner-select__content {
        min-height: 400px;
    }

    .planner-select__loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        padding: 64px 24px;
        color: rgba(255, 255, 255, 0.5);
    }

    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255, 255, 255, 0.1);
        border-top-color: #7C3AED;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    .planner-select__empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 24px;
        padding: 64px 24px;
        text-align: center;
    }

    .empty-icon {
        color: rgba(255, 255, 255, 0.2);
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

    .planner-select__create-btn {
        padding: 12px 24px;
        background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
        border: none;
        border-radius: 10px;
        color: white;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .planner-select__create-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
    }

    .planner-select__list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
    }

    .planner-select__create-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 24px;
        background: rgba(255, 255, 255, 0.03);
        border: 2px dashed rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .planner-select__create-card:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(124, 58, 237, 0.3);
        transform: translateY(-2px);
    }

    .planner-select__create-card:focus {
        outline: none;
        border-color: rgba(124, 58, 237, 0.5);
        box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
    }

    .create-card__icon {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(124, 58, 237, 0.1);
        border-radius: 12px;
        color: #7C3AED;
    }

    .create-card__text {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .create-card__title {
        font-size: 16px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.9);
    }

    .create-card__subtitle {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.5);
    }

    @media (max-width: 768px) {
        .planner-select {
            padding: 16px;
        }

        .planner-select__header {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
        }

        .planner-select__actions {
            width: 100%;
        }

        .planner-select__list {
            grid-template-columns: 1fr;
        }
    }
</style>
