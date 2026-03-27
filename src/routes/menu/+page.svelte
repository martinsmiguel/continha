<script lang="ts">
/**
 * Menu Central - The Hub
 *
 * Central navigation point after entering the app.
 * Provides 4 main paths: Create, Access, Join, Settings.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { goto } from '$app/navigation';
import { onMount } from 'svelte';
import { browser } from '$app/environment';
import { avatarStore, plannerStore } from '$lib/stores';
import type { Avatar } from '$lib/types';

// Animation states
let isVisible = $state(false);
let greeting = $state('Bem-vindo');
let quickAccessPlanners: { id: string; name: string; avatarName: string; avatarColor: string }[] = $state([]);

onMount(async () => {
	if (!browser) return;

	// Load stores
	await avatarStore.loadAll();

	// ADR-009: Menu só acessível com avatar selecionado
	if (!$avatarStore.selectedAvatar) {
		goto('/launcher');
		return;
	}

	// ADR-009: NAO carregar avatar salvo - fluxo Netflix
	// await avatarStore.loadSelected();

	const selectedAvatar = $avatarStore.selectedAvatar;
	if (selectedAvatar) {
		greeting = `Bem-vindo, ${selectedAvatar.name.split(' ')[0]}!`;

		// Load planners for quick access
		await plannerStore.loadByAvatar(selectedAvatar.id);
		const planners = $plannerStore.planners.slice(0, 3); // Top 3 recent planners

		quickAccessPlanners = planners.map(p => ({
			id: p.id,
			name: p.name,
			avatarName: selectedAvatar.name,
			avatarColor: selectedAvatar.color
		}));
	}

	// Trigger animation
	setTimeout(() => (isVisible = true), 100);
});

// Navigation handlers
function handleCreate() {
	goto('/wizard/create');
}

function handleAccessProfiles() {
	// Vai para seletor de planners do avatar atual
	goto('/planner-select');
}

function handleJoinInvite() {
	goto('/invite');
}

function handleSettings() {
	goto('/settings');
}

async function handleLogout() {
	// ADR-009: Sair do perfil - desseleciona avatar e planner, volta para launcher
	await plannerStore.unload(); // Desseleciona planner
	avatarStore.select(null); // Desseleciona avatar
	goto('/launcher');
}

async function handleQuickAccess(plannerId: string) {
	const planner = $plannerStore.planners.find(p => p.id === plannerId);
	if (planner) {
		await plannerStore.select(planner);
		goto('/');
	}
}
</script>

<div class="menu" class:visible={isVisible}>
	<div class="menu__content">
		<!-- Header -->
		<header class="menu__header">
			<h1 class="menu__greeting">{greeting} 👋</h1>
			<p class="menu__subtitle">O que deseja fazer hoje?</p>
		</header>

		<!-- Quick Access (if available) -->
		{#if quickAccessPlanners.length > 0}
			<section class="menu__quick-access">
				<h2 class="menu__section-title">Acesso Rapido</h2>
				<div class="menu__quick-list">
					{#each quickAccessPlanners as planner}
						<button
							class="menu__quick-item"
							onclick={() => handleQuickAccess(planner.id)}
						>
							<div class="menu__quick-avatar" style="background: {planner.avatarColor}">
								{planner.avatarName.charAt(0).toUpperCase()}
							</div>
							<div class="menu__quick-info">
								<span class="menu__quick-name">{planner.name}</span>
								<span class="menu__quick-hint">Continuar de onde parou</span>
							</div>
							<svg class="menu__quick-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M5 12h14M12 5l7 7-7 7"/>
							</svg>
						</button>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Main Options Grid -->
		<section class="menu__options">
			<h2 class="menu__section-title">Menu Principal</h2>
			<div class="menu__grid">
				<!-- Option 1: Create New -->
				<button class="menu__card menu__card--featured" onclick={handleCreate}>
					<div class="menu__card-icon menu__card-icon--primary">
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="12" y1="5" x2="12" y2="19"/>
							<line x1="5" y1="12" x2="19" y2="12"/>
						</svg>
					</div>
					<div class="menu__card-content">
						<h3 class="menu__card-title">Criar Novo Planejador</h3>
						<p class="menu__card-desc">Comece do zero com um novo perfil</p>
					</div>
					<svg class="menu__card-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>

				<!-- Option 2: Access Planners -->
				<button class="menu__card" onclick={handleAccessProfiles}>
					<div class="menu__card-icon">
						<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
							<line x1="3" y1="9" x2="21" y2="9"/>
							<line x1="9" y1="21" x2="9" y2="9"/>
						</svg>
					</div>
					<div class="menu__card-content">
						<h3 class="menu__card-title">Meus Planners</h3>
						<p class="menu__card-desc">Acesse seus planejadores existentes</p>
					</div>
					<svg class="menu__card-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>

				<!-- Option 3: Join Invitation -->
				<button class="menu__card" onclick={handleJoinInvite}>
					<div class="menu__card-icon">
						<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
							<polyline points="22,6 12,13 2,6"/>
						</svg>
					</div>
					<div class="menu__card-content">
						<h3 class="menu__card-title">Participar de Convite</h3>
						<p class="menu__card-desc">Aceite convite para planner existente</p>
					</div>
					<svg class="menu__card-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>

<!-- Option 4: Settings -->
		<button class="menu__card menu__card--secondary" onclick={handleSettings}>
			<div class="menu__card-icon menu__card-icon--secondary">
				<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="12" cy="12" r="3"/>
					<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
				</svg>
			</div>
			<div class="menu__card-content">
				<h3 class="menu__card-title">Configuracoes</h3>
				<p class="menu__card-desc">Editar perfil e preferencias</p>
			</div>
			<svg class="menu__card-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M5 12h14M12 5l7 7-7 7"/>
			</svg>
		</button>

		<!-- Divider -->
		<div class="menu__divider">
			<span>Sessao</span>
		</div>

		<!-- Option 5: Logout -->
		<button class="menu__card menu__card--logout" onclick={handleLogout}>
			<div class="menu__card-icon menu__card-icon--logout">
				<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
					<polyline points="16 17 21 12 16 7"/>
					<line x1="21" y1="12" x2="9" y2="12"/>
				</svg>
			</div>
			<div class="menu__card-content">
				<h3 class="menu__card-title">Sair do Perfil</h3>
				<p class="menu__card-desc">Trocar para outro perfil</p>
			</div>
			<svg class="menu__card-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M5 12h14M12 5l7 7-7 7"/>
			</svg>
		</button>
	</div>
</section>
	</div>

	<!-- Background Decoration -->
	<div class="menu__bg-decoration menu__bg-decoration--1"></div>
	<div class="menu__bg-decoration menu__bg-decoration--2"></div>
</div>

<style>
	.menu {
		min-height: 100vh;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 48px 24px;
		position: relative;
		overflow: hidden;
		opacity: 0;
		transform: translateY(20px);
		transition: opacity 0.6s ease, transform 0.6s ease;
	}

	.menu.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.menu__content {
		width: 100%;
		max-width: 600px;
		position: relative;
		z-index: 1;
	}

	/* Header */
	.menu__header {
		text-align: center;
		margin-bottom: 48px;
	}

	.menu__greeting {
		font-size: 32px;
		font-weight: 700;
		margin: 0 0 8px 0;
		background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		letter-spacing: -0.02em;
	}

	.menu__subtitle {
		font-size: 16px;
		color: rgba(255, 255, 255, 0.6);
		margin: 0;
		font-weight: 400;
	}

	/* Section Titles */
	.menu__section-title {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: rgba(255, 255, 255, 0.4);
		margin: 0 0 16px 16px;
	}

	/* Quick Access */
	.menu__quick-access {
		margin-bottom: 40px;
	}

	.menu__quick-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.menu__quick-item {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 16px 20px;
		background: rgba(124, 58, 237, 0.1);
		border: 1px solid rgba(124, 58, 237, 0.2);
		border-radius: 16px;
		cursor: pointer;
		transition: all 0.3s ease;
		text-align: left;
		width: 100%;
	}

	.menu__quick-item:hover {
		background: rgba(124, 58, 237, 0.15);
		border-color: rgba(124, 58, 237, 0.4);
		transform: translateX(4px);
	}

	.menu__quick-avatar {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		font-weight: 600;
		color: white;
		flex-shrink: 0;
	}

	.menu__quick-info {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.menu__quick-name {
		font-size: 16px;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.95);
	}

	.menu__quick-hint {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.5);
	}

	.menu__quick-arrow {
		color: rgba(124, 58, 237, 0.8);
		transition: transform 0.3s ease;
	}

	.menu__quick-item:hover .menu__quick-arrow {
		transform: translateX(4px);
	}

	/* Options Grid */
	.menu__options {
		margin-bottom: 40px;
	}

	.menu__grid {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	/* Cards */
	.menu__card {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 20px;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 16px;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		text-align: left;
		width: 100%;
	}

	.menu__card:hover {
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.15);
		transform: translateY(-2px);
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
	}

	.menu__card--featured {
		background: linear-gradient(135deg, rgba(124, 58, 237, 0.15) 0%, rgba(124, 58, 237, 0.05) 100%);
		border-color: rgba(124, 58, 237, 0.3);
	}

	.menu__card--featured:hover {
		background: linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(124, 58, 237, 0.08) 100%);
		border-color: rgba(124, 58, 237, 0.5);
		box-shadow: 0 8px 32px rgba(124, 58, 237, 0.2);
	}

	.menu__card--secondary {
		background: rgba(255, 255, 255, 0.02);
		border-color: rgba(255, 255, 255, 0.05);
	}

	.menu__card--secondary:hover {
		background: rgba(255, 255, 255, 0.05);
		border-color: rgba(255, 255, 255, 0.1);
	}

	.menu__card-icon {
		width: 56px;
		height: 56px;
		border-radius: 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.08);
		color: rgba(255, 255, 255, 0.9);
		flex-shrink: 0;
		transition: all 0.3s ease;
	}

	.menu__card:hover .menu__card-icon {
		transform: scale(1.05);
	}

	.menu__card-icon--primary {
		background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);
		color: white;
		box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
	}

	.menu__card-icon--secondary {
		background: rgba(255, 255, 255, 0.05);
		color: rgba(255, 255, 255, 0.6);
	}

	.menu__card-content {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.menu__card-title {
		font-size: 17px;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.95);
		margin: 0;
	}

	.menu__card-desc {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.5);
		margin: 0;
	}

	.menu__card-arrow {
		color: rgba(255, 255, 255, 0.3);
		transition: all 0.3s ease;
	}

	.menu__card:hover .menu__card-arrow {
		color: rgba(255, 255, 255, 0.8);
		transform: translateX(4px);
	}

	/* Divider */
	.menu__divider {
		display: flex;
		align-items: center;
		gap: 16px;
		margin: 16px 0;
		color: rgba(255, 255, 255, 0.3);
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	.menu__divider::before,
	.menu__divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: rgba(255, 255, 255, 0.1);
	}

	/* Logout Card */
	.menu__card--logout {
		background: rgba(248, 113, 113, 0.05);
		border-color: rgba(248, 113, 113, 0.2);
	}

	.menu__card--logout:hover {
		background: rgba(248, 113, 113, 0.1);
		border-color: rgba(248, 113, 113, 0.4);
		transform: translateY(-2px);
	}

	.menu__card-icon--logout {
		background: rgba(248, 113, 113, 0.1);
		color: #F87171;
	}

	.menu__card--logout:hover .menu__card-icon--logout {
		background: rgba(248, 113, 113, 0.2);
		color: #FCA5A5;
	}

	/* Background Decorations */
	.menu__bg-decoration {
		position: fixed;
		border-radius: 50%;
		filter: blur(80px);
		opacity: 0.3;
		pointer-events: none;
		z-index: 0;
	}

	.menu__bg-decoration--1 {
		width: 400px;
		height: 400px;
		top: -100px;
		left: -100px;
		background: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);
		animation: float 8s ease-in-out infinite;
	}

	.menu__bg-decoration--2 {
		width: 300px;
		height: 300px;
		bottom: -50px;
		right: -50px;
		background: radial-gradient(circle, rgba(20, 184, 166, 0.1) 0%, transparent 70%);
		animation: float 10s ease-in-out infinite reverse;
	}

	@keyframes float {
		0%, 100% { transform: translate(0, 0); }
		50% { transform: translate(20px, -20px); }
	}

	/* Responsive */
	@media (max-width: 480px) {
		.menu {
			padding: 32px 16px;
		}

		.menu__greeting {
			font-size: 28px;
		}

		.menu__card {
			padding: 16px;
		}

		.menu__card-icon {
			width: 48px;
			height: 48px;
		}
	}
</style>
