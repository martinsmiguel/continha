<script lang="ts">
/**
 * PlannerCard Component
 *
 * Card for planner/save file selection.
 * Features: preview of data, actions, states (empty, populated, loading).
 *
 * @see docs/adrs/005-liquid-glass-ui-design-system.md
 */

import type { PlannerPreview } from '$lib/types';

interface Props {
  planner: PlannerPreview;
  onSelect: (planner: PlannerPreview) => void;
  onDelete?: (planner: PlannerPreview) => void;
  onExport?: (planner: PlannerPreview) => void;
  isLoading?: boolean;
}

let { 
  planner, 
  onSelect, 
  onDelete,
  onExport,
  isLoading = false 
}: Props = $props();

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value / 100);
}

function formatLastAccessed(date: string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      if (diffMinutes < 5) return 'Agora mesmo';
      return `${diffMinutes} minutos atrás`;
    }
    return diffHours === 1 ? '1 hora atrás' : `${diffHours} horas atrás`;
  }
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `${diffDays} dias atrás`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atrás`;
  return d.toLocaleDateString('pt-BR');
}

function getThumbnailColor(name: string): string {
  const colors = [
    '#7C3AED', '#14B8A6', '#F87171', '#60A5FA', 
    '#FBBF24', '#A78BFA', '#34D399', '#F472B6',
  ];
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}
</script>

<div 
  class="planner-card"
  class:planner-card--loading={isLoading}
  onclick={() => onSelect(planner)}
  role="button"
  tabindex="0"
  onkeydown={(e) => e.key === 'Enter' && onSelect(planner)}
>
  <div class="planner-thumbnail" style="background-color: {getThumbnailColor(planner.name)};">
    <span class="planner-initials">{planner.name.slice(0, 2).toUpperCase()}</span>
    
    {#if isLoading}
      <div class="planner-loading-overlay">
        <div class="loading-spinner"></div>
      </div>
    {/if}
  </div>
  
  <div class="planner-content">
    <div class="planner-header">
      <h3 class="planner-name">{planner.name}</h3>
      <span class="planner-last-accessed">{formatLastAccessed(planner.lastAccessedAt)}</span>
    </div>
    
    <div class="planner-stats">
      <div class="planner-stat">
        <span class="planner-stat-value" class:positive={planner.totalBalance >= 0} class:negative={planner.totalBalance < 0}>
          {formatCurrency(planner.totalBalance)}
        </span>
        <span class="planner-stat-label">Saldo</span>
      </div>
      
      <div class="planner-stat">
        <span class="planner-stat-value">{planner.memberCount}</span>
        <span class="planner-stat-label">{planner.memberCount === 1 ? 'Membro' : 'Membros'}</span>
      </div>
      
      <div class="planner-stat">
        <span class="planner-stat-value">{planner.transactionCount}</span>
        <span class="planner-stat-label">{planner.transactionCount === 1 ? 'Transação' : 'Transações'}</span>
      </div>
    </div>
  </div>
  
  <div class="planner-actions">
    {#if onExport}
      <button 
        class="planner-action-btn"
        onclick={(e) => { e.stopPropagation(); onExport(planner); }}
        title="Exportar"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7,10 12,15 17,10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
    {/if}
    
    {#if onDelete}
      <button 
        class="planner-action-btn planner-action-btn--danger"
        onclick={(e) => { e.stopPropagation(); onDelete(planner); }}
        title="Excluir"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18"/>
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
        </svg>
      </button>
    {/if}
  </div>
</div>

<style>
  .planner-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
  }

  .planner-card:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(124, 58, 237, 0.5);
    box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.3), 0 4px 16px rgba(0, 0, 0, 0.3);
    transform: translateY(-2px);
  }

  .planner-card--loading {
    opacity: 0.7;
    cursor: wait;
  }

  .planner-thumbnail {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }

  .planner-initials {
    font-size: 24px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.95);
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .planner-loading-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .loading-spinner {
    width: 24px;
    height: 24px;
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-top-color: #7C3AED;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .planner-content {
    flex: 1;
    min-width: 0;
  }

  .planner-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 12px;
  }

  .planner-name {
    font-size: 18px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .planner-last-accessed {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    flex-shrink: 0;
    margin-left: 12px;
  }

  .planner-stats {
    display: flex;
    gap: 24px;
  }

  .planner-stat {
    display: flex;
    flex-direction: column;
  }

  .planner-stat-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
  }

  .planner-stat-value.positive {
    color: #14B8A6;
  }

  .planner-stat-value.negative {
    color: #F87171;
  }

  .planner-stat-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .planner-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .planner-card:hover .planner-actions {
    opacity: 1;
  }

  .planner-action-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.6);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .planner-action-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.95);
  }

  .planner-action-btn--danger:hover {
    background: rgba(248, 113, 113, 0.2);
    color: #F87171;
    border-color: rgba(248, 113, 113, 0.5);
  }
</style>
