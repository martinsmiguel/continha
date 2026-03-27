<script lang="ts">
/**
 * SidebarNavigation Component
 *
 * VS Code / macOS style sidebar navigation.
 * Features: collapsible, badges, active states.
 *
 * @see docs/adrs/005-liquid-glass-ui-design-system.md
 */

import { page } from '$app/stores';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  badge?: number;
}

interface Props {
  items: NavItem[];
  collapsed?: boolean;
  onToggle?: () => void;
}

let { items, collapsed = false, onToggle }: Props = $props();

function isActive(href: string): boolean {
  return $page.url.pathname === href || $page.url.pathname.startsWith(href + '/');
}
</script>

<aside class="sidebar" class:sidebar--collapsed={collapsed}>
  <div class="sidebar__header">
    <button class="sidebar__toggle" onclick={onToggle} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class:rotated={collapsed}>
        <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/>
      </svg>
    </button>
  </div>

  <nav class="sidebar__nav">
    {#each items as item (item.id)}
      <a 
        href={item.href}
        class="sidebar__item"
        class:sidebar__item--active={isActive(item.href)}
      >
        <span class="sidebar__icon">
          {@html item.icon}
        </span>
        <span class="sidebar__label">{item.label}</span>
        {#if item.badge}
          <span class="sidebar__badge">{item.badge > 99 ? '99+' : item.badge}</span>
        {/if}
      </a>
    {/each}
  </nav>

  <div class="sidebar__footer">
    <slot name="footer"></slot>
  </div>
</aside>

<style>
  .sidebar {
    width: 240px;
    height: 100vh;
    background: rgba(255, 255, 255, 0.03);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    display: flex;
    flex-direction: column;
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: fixed;
    left: 0;
    top: 0;
    z-index: 100;
  }

  .sidebar--collapsed {
    width: 64px;
  }

  .sidebar__header {
    padding: 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    justify-content: flex-end;
  }

  .sidebar__toggle {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .sidebar__toggle:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
  }

  .sidebar__toggle svg {
    transition: transform 0.3s ease;
  }

  .sidebar--collapsed .sidebar__toggle svg.rotated {
    transform: rotate(180deg);
  }

  .sidebar__nav {
    flex: 1;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow-y: auto;
  }

  .sidebar__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.6);
    text-decoration: none;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .sidebar__item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.9);
  }

  .sidebar__item--active {
    background: rgba(124, 58, 237, 0.15);
    color: rgba(255, 255, 255, 0.95);
    border-left: 3px solid #7C3AED;
    margin-left: -3px;
  }

  .sidebar__item--active:hover {
    background: rgba(124, 58, 237, 0.2);
  }

  .sidebar__icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sidebar__icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .sidebar__label {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 1;
    transition: opacity 0.2s ease, width 0.2s ease;
  }

  .sidebar--collapsed .sidebar__label {
    opacity: 0;
    width: 0;
    position: absolute;
  }

  .sidebar__badge {
    margin-left: auto;
    padding: 2px 8px;
    background: #F87171;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 600;
    color: white;
    flex-shrink: 0;
    opacity: 1;
    transition: opacity 0.2s ease;
  }

  .sidebar--collapsed .sidebar__badge {
    opacity: 0;
  }

  .sidebar__footer {
    padding: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
  }

  /* Custom scrollbar */
  .sidebar__nav::-webkit-scrollbar {
    width: 4px;
  }

  .sidebar__nav::-webkit-scrollbar-track {
    background: transparent;
  }

  .sidebar__nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
  }

  .sidebar__nav::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.2);
  }
</style>
