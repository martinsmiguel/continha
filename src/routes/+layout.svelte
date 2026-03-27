<script lang="ts">
/**
 * Root Layout
 *
 * Applies Liquid Glass Dark Theme globally.
 * Shows DashboardNav when in READY state.
 *
 * @see docs/adrs/007-onboarding-flow-and-app-state.md
 */

import { onMount } from 'svelte';
import { browser } from '$app/environment';
import { appState, avatarStore } from '$lib/stores';
import DashboardNav from '$lib/components/layout/DashboardNav.svelte';
import '../app.css';

// Sidebar collapsed state
let sidebarCollapsed = $state(false);

// Load avatars list on mount (don't auto-select)
// ADR-009: Fluxo Netflix - app sempre inicia sem avatar selecionado
onMount(async () => {
	if (!browser) return;

	// Carrega lista de avatars disponiveis, mas NAO seleciona nenhum
	await avatarStore.loadAll();
	// Note: NAO chamamos loadSelected() - usuario deve escolher no launcher
});
</script>

<div class="app-container" class:with-sidebar={$appState === 'READY'} class:sidebar-collapsed={$appState === 'READY' && sidebarCollapsed}>
  {#if $appState === 'LOADING'}
  <div class="loading-screen">
    <div class="loading-spinner"></div>
    <p>Carregando...</p>
  </div>
  {:else}
  {#if $appState === 'READY'}
  <DashboardNav bind:isCollapsed={sidebarCollapsed} />
  {/if}

  <main class="main-content">
    <slot />
  </main>
  {/if}
</div>

<style>
  .app-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
    background-attachment: fixed;
    color: rgba(255, 255, 255, 0.95);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }

  .app-container.with-sidebar {
    display: flex;
  }

  .main-content {
    flex: 1;
    min-height: 100vh;
  }

.with-sidebar .main-content {
  margin-left: 260px;
  padding: 24px;
}

/* Adjust margin when sidebar is collapsed */
.app-container.sidebar-collapsed .main-content {
  margin-left: 72px;
}

/* Ambient glow effects */
  .app-container::before {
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

  .app-container::after {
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
</style>
