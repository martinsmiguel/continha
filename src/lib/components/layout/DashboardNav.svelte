<script lang="ts">
/**
 * Dashboard Navigation Sidebar
 *
 * Fixed sidebar for dashboard pages with navigation and account switching.
 * Collapsible on mobile and can be toggled on desktop.
 */

import { page } from '$app/stores';
import { goto } from '$app/navigation';
import { avatarStore, plannerStore } from '$lib/stores';
import Icon from '$lib/components/base/Icon.svelte';

// Props
let { isCollapsed = $bindable(false) } = $props();

// Navigation items
const navItems = [
  { id: 'dashboard', label: 'Dashboard', href: '/', icon: 'chart-bar' as const },
  { id: 'transactions', label: 'Transações', href: '/transactions', icon: 'credit-card' as const },
  { id: 'members', label: 'Membros', href: '/members', icon: 'user-group' as const },
  { id: 'goals', label: 'Metas', href: '/goals', icon: 'flag' as const },
];

function toggleSidebar() {
  isCollapsed = !isCollapsed;
}

function isActive(href: string): boolean {
  return $page.url.pathname === href || $page.url.pathname.startsWith(href + '/');
}

function handleSwitchProfile() {
  // Deselect current avatar
  avatarStore.select(null);
  goto('/launcher');
}

function handleSwitchPlanner() {
  // Deselect current planner
  plannerStore.unload();
  goto('/planner-select');
}

function getAvatarInitials(name: string): string {
  return name
  .split(' ')
  .map(word => word[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();
}
</script>

<aside class="dashboard-nav" class:collapsed={isCollapsed}>
  <!-- Toggle Button -->
  <button class="nav-toggle" onclick={toggleSidebar} aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class:rotate={isCollapsed}>
      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  </button>

  <!-- Brand -->
  <div class="nav-brand">
    <div class="brand-logo"><Icon name="wallet" size="lg" /></div>
    {#if !isCollapsed}
    <span class="brand-name">Continha</span>
    {/if}
  </div>

  <!-- Main Navigation -->
  <nav class="nav-main">
    {#each navItems as item}
    <a
      href={item.href}
      class="nav-item"
      class:active={isActive(item.href)}
      title={isCollapsed ? item.label : ''}
    >
      <span class="nav-icon"><Icon name={item.icon} size="md" /></span>
      {#if !isCollapsed}
      <span class="nav-label">{item.label}</span>
      {/if}
    </a>
    {/each}
  </nav>

  <!-- Account Section -->
  <div class="nav-account">
    {#if !isCollapsed}
    <div class="account-header">
      <span class="account-title">Conta</span>
    </div>
    {/if}

    {#if $avatarStore.selectedAvatar}
    <div class="account-info">
      <div
        class="account-avatar"
        style="background-color: {$avatarStore.selectedAvatar.color};"
      >
        <span class="avatar-initials">
          {getAvatarInitials($avatarStore.selectedAvatar.name)}
        </span>
      </div>
      {#if !isCollapsed}
      <div class="account-details">
        <span class="account-name">{$avatarStore.selectedAvatar.name}</span>
        <span class="account-planner">{$plannerStore.selectedPlanner?.name || 'Sem planner'}</span>
      </div>
      {/if}
    </div>
    {/if}

    <div class="account-actions">
      <button class="account-btn" onclick={handleSwitchProfile} title={isCollapsed ? 'Trocar Perfil' : ''}>
        <span class="btn-icon"><Icon name="user" size="sm" /></span>
        {#if !isCollapsed}
        <span class="btn-label">Trocar Perfil</span>
        {/if}
      </button>
      <button class="account-btn" onclick={handleSwitchPlanner} title={isCollapsed ? 'Trocar Planner' : ''}>
        <span class="btn-icon"><Icon name="folder" size="sm" /></span>
        {#if !isCollapsed}
        <span class="btn-label">Trocar Planner</span>
        {/if}
      </button>
    </div>
  </div>
</aside>

<style>
  .dashboard-nav {
    position: fixed;
    left: 0;
    top: 0;
    width: 260px;
    height: 100vh;
    background: rgba(255, 255, 255, 0.03);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    display: flex;
    flex-direction: column;
    padding: 24px 16px;
    z-index: 100;
  }

  /* Brand */
  .nav-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 8px 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 24px;
  }

  .brand-logo {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    background: linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(20, 184, 166, 0.2) 100%);
    border-radius: 12px;
  }

  .brand-name {
    font-size: 20px;
    font-weight: 700;
    background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* Main Navigation */
  .nav-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.6);
    text-decoration: none;
    transition: all 0.2s ease;
  }

  .nav-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.9);
  }

  .nav-item.active {
    background: rgba(124, 58, 237, 0.15);
    color: rgba(255, 255, 255, 0.95);
  }

  .nav-icon {
    font-size: 18px;
    width: 24px;
    text-align: center;
  }

  .nav-label {
    font-size: 15px;
    font-weight: 500;
  }

  /* Account Section */
  .nav-account {
    padding-top: 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .account-header {
    padding: 0 8px 12px;
  }

  .account-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.4);
  }

  .account-info {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    margin-bottom: 12px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .account-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .avatar-initials {
    font-size: 14px;
    font-weight: 600;
    color: white;
  }

  .account-details {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .account-name {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .account-planner {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .account-actions {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .account-btn {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-radius: 10px;
    background: transparent;
    border: none;
    color: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .account-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.8);
  }

  .btn-icon {
    font-size: 16px;
    width: 24px;
    text-align: center;
  }

.btn-label {
  font-size: 13px;
}

/* Toggle Button */
.nav-toggle {
  position: absolute;
  right: -12px;
  top: 24px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(124, 58, 237, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.2);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: all 0.3s ease;
  z-index: 101;
}

.nav-toggle:hover {
  background: rgba(124, 58, 237, 1);
  transform: scale(1.1);
}

.nav-toggle svg {
  width: 14px;
  height: 14px;
  transition: transform 0.3s ease;
}

.nav-toggle svg.rotate {
  transform: rotate(180deg);
}

/* Collapsed State */
.dashboard-nav.collapsed {
  width: 72px;
  padding: 24px 12px;
}

.dashboard-nav.collapsed .nav-brand {
  justify-content: center;
  padding: 0 0 24px;
}

.dashboard-nav.collapsed .brand-logo {
  width: 48px;
  height: 48px;
}

.dashboard-nav.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

.dashboard-nav.collapsed .nav-icon {
  width: 24px;
  margin: 0;
}

.dashboard-nav.collapsed .account-info {
  justify-content: center;
  padding: 8px;
}

.dashboard-nav.collapsed .account-avatar {
  width: 36px;
  height: 36px;
}

.dashboard-nav.collapsed .account-btn {
  justify-content: center;
  padding: 10px;
}

.dashboard-nav.collapsed .btn-icon {
  margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard-nav {
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }

  .dashboard-nav.collapsed {
    transform: translateX(0);
    width: 260px;
  }

  .dashboard-nav:not(.collapsed) {
    transform: translateX(0);
  }
}
</style>
