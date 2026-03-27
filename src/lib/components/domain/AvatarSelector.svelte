<script lang="ts">
/**
 * AvatarSelector Component
 *
 * Grid of selectable avatars with creation option.
 * Features: selection states, add new, edit/delete actions.
 *
 * @see docs/adrs/005-liquid-glass-ui-design-system.md
 */

import { tokens } from '$lib/design/tokens';
import type { Avatar } from '$lib/types';

interface Props {
	avatars: Avatar[];
	selectedId: string | null;
	onSelect: (avatar: Avatar) => void;
	onCreate: () => void;
	onEdit?: (avatar: Avatar) => void;
	onArchive?: (avatar: Avatar) => void;
	onDelete?: (avatar: Avatar) => void;
	showArchived?: boolean;
}

let {
	avatars,
	selectedId,
	onSelect,
	onCreate,
	onEdit,
	onArchive,
	onDelete,
	showArchived = false
}: Props = $props();

function getAvatarSize(): string {
	return tokens.components.avatar.xl;
}

function formatLastAccessed(date: string): string {
	const d = new Date(date);
	const now = new Date();
	const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

	if (diffDays === 0) return 'Hoje';
	if (diffDays === 1) return 'Ontem';
	if (diffDays < 7) return `${diffDays} dias atras`;
	if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atras`;
	return d.toLocaleDateString('pt-BR');
}
</script>

<div class="avatar-selector">
	<div class="avatar-grid">
		{#each avatars as avatar (avatar.id)}
			<div
				class="avatar-card"
				class:avatar-card--selected={selectedId === avatar.id}
				onclick={() => onSelect(avatar)}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && onSelect(avatar)}
			>
				<div class="avatar-image-container">
					<div
						class="avatar-image"
						style="background-color: {avatar.color};"
					>
						{#if avatar.imageUrl}
							<img src={avatar.imageUrl} alt={avatar.name} />
						{:else}
							<span class="avatar-initials">{avatar.initials}</span>
						{/if}
					</div>

					{#if onEdit || onArchive || onDelete}
						<div class="avatar-actions">
							{#if onEdit}
								<button
									class="avatar-action-btn"
									onclick={(e) => { e.stopPropagation(); onEdit(avatar); }}
									title="Editar"
								>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
										<path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/>
									</svg>
								</button>
							{/if}
							{#if onArchive}
								<button
									class="avatar-action-btn"
									onclick={(e) => { e.stopPropagation(); onArchive(avatar); }}
									title="Arquivar"
								>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M21 8v13H3V8M1 3h22v5H1z"/>
										<path d="M10 12h4"/>
									</svg>
								</button>
							{/if}
							{#if onDelete}
								<button
									class="avatar-action-btn avatar-action-btn--danger"
									onclick={(e) => { e.stopPropagation(); onDelete(avatar); }}
									title="Excluir Permanentemente"
								>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M3 6h18"/>
										<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
										<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
									</svg>
								</button>
							{/if}
						</div>
					{/if}
				</div>

				<div class="avatar-info">
					<span class="avatar-name">{avatar.name}</span>
					<span class="avatar-last-accessed">{formatLastAccessed(avatar.lastAccessedAt)}</span>
				</div>
			</div>
		{/each}

		<!-- Add New Avatar -->
		<div
			class="avatar-card avatar-card--add"
			onclick={onCreate}
			role="button"
			tabindex="0"
			onkeydown={(e) => e.key === 'Enter' && onCreate()}
		>
			<div class="avatar-image-container">
				<div class="avatar-image avatar-image--add">
					<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M12 5v14"/>
						<path d="M5 12h14"/>
					</svg>
				</div>
			</div>
			<div class="avatar-info">
				<span class="avatar-name">Novo Avatar</span>
				<span class="avatar-last-accessed">Criar perfil</span>
			</div>
		</div>
	</div>
</div>

<style>
	.avatar-selector {
		width: 100%;
		max-width: 800px;
		margin: 0 auto;
	}

	.avatar-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 24px;
		padding: 24px;
	}

	.avatar-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 24px;
		background: var(--color-surface-thin);
		border: 1px solid var(--color-border-glass);
		border-radius: var(--radius-lg);
		cursor: pointer;
		transition: var(--transition-default);
		position: relative;
	}

	.avatar-card:hover {
		background: var(--color-surface-regular);
		border-color: var(--color-border-glass-hover);
		transform: translateY(-2px);
		box-shadow: var(--shadow-depth2);
	}

	.avatar-card--selected {
		background: var(--color-surface-thick);
		border-color: var(--color-primary-violet);
		box-shadow: 0 0 0 2px var(--color-primary-violet-glow), var(--shadow-depth2);
	}

	.avatar-card--selected:hover {
		border-color: var(--color-primary-violet);
	}

	.avatar-card--add {
		border-style: dashed;
		border-color: var(--color-border-glass-hover);
	}

	.avatar-card--add:hover {
		border-color: var(--color-primary-violet);
		background: var(--color-surface-regular);
	}

	.avatar-image-container {
		position: relative;
		margin-bottom: 16px;
	}

	.avatar-image {
		width: 96px;
		height: 96px;
		border-radius: var(--radius-full);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		box-shadow: var(--shadow-depth1);
		transition: var(--transition-default);
	}

	.avatar-card:hover .avatar-image {
		transform: scale(1.05);
	}

	.avatar-image img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar-initials {
		font-size: 36px;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.95);
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
	}

	.avatar-image--add {
		background: transparent;
		border: 2px dashed var(--color-border-glass-hover);
		color: var(--color-text-secondary);
	}

	.avatar-card:hover .avatar-image--add {
		border-color: var(--color-primary-violet);
		color: var(--color-primary-violet);
	}

	.avatar-actions {
		position: absolute;
		top: -8px;
		right: -8px;
		display: flex;
		gap: 4px;
		opacity: 0;
		transition: var(--transition-fast);
	}

	.avatar-card:hover .avatar-actions {
		opacity: 1;
	}

	.avatar-action-btn {
		width: 28px;
		height: 28px;
		border-radius: var(--radius-full);
		background: var(--color-surface-thick);
		border: 1px solid var(--color-border-glass);
		color: var(--color-text-secondary);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: var(--transition-fast);
	}

	.avatar-action-btn:hover {
		background: var(--color-primary-violet);
		color: white;
		border-color: var(--color-primary-violet);
	}

	.avatar-action-btn--danger:hover {
		background: var(--color-semantic-danger);
		border-color: var(--color-semantic-danger);
	}

	.avatar-info {
		text-align: center;
	}

	.avatar-name {
		display: block;
		font-size: 16px;
		font-weight: 600;
		color: var(--color-text-primary);
		margin-bottom: 4px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 120px;
	}

	.avatar-last-accessed {
		display: block;
		font-size: 12px;
		color: var(--color-text-tertiary);
	}

	/* CSS Variables */
	:global(:root) {
		--color-surface-thin: rgba(255, 255, 255, 0.05);
		--color-surface-regular: rgba(255, 255, 255, 0.08);
		--color-surface-thick: rgba(255, 255, 255, 0.12);
		--color-border-glass: rgba(255, 255, 255, 0.1);
		--color-border-glass-hover: rgba(255, 255, 255, 0.2);
		--color-primary-violet: #7C3AED;
		--color-primary-violet-glow: rgba(124, 58, 237, 0.3);
		--color-text-primary: rgba(255, 255, 255, 0.95);
		--color-text-secondary: rgba(255, 255, 255, 0.6);
		--color-text-tertiary: rgba(255, 255, 255, 0.4);
		--color-semantic-danger: #F87171;
		--radius-lg: 16px;
		--radius-full: 9999px;
		--transition-default: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		--transition-fast: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
		--shadow-depth1: 0 2px 8px rgba(0, 0, 0, 0.2);
		--shadow-depth2: 0 4px 16px rgba(0, 0, 0, 0.3);
	}
</style>
