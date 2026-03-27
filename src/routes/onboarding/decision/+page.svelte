<script lang="ts">
/**
 * Decision Page - Post-Avatar Choice
 *
 * ADR-009: After creating an avatar, user chooses between:
 * 1. Create their own planner
 * 2. Return to menu to join existing planner
 *
 * This is the critical "flexibility point" that allows users to
 * participate without being forced to create data.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { goto } from '$app/navigation';
import { browser } from '$app/environment';
import { avatarStore } from '$lib/stores';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';

// Animation states
let isVisible = $state(false);
let avatarPulse = $state(false);

// Get selected avatar
let selectedAvatar = $derived($avatarStore.selectedAvatar);

// Trigger animations
$effect(() => {
	if (browser) {
		setTimeout(() => (isVisible = true), 100);
		setTimeout(() => (avatarPulse = true), 300);
	}
});

// Navigation handlers
function handleCreatePlanner() {
	goto('/wizard/create');
}

function handleBackToMenu() {
	goto('/menu');
}

function handleBackToAvatar() {
	goto('/onboarding/avatar');
}

function getInitials(name: string): string {
	return name
		.split(' ')
		.map(word => word[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();
}
</script>

<div class="decision" class:visible={isVisible}>
	<div class="decision__container">
		<!-- Header with back button -->
		<header class="decision__header">
			<button class="decision__back-btn" onclick={handleBackToAvatar} aria-label="Voltar">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
			</button>
		</header>

		<!-- Success Section -->
		<section class="decision__success">
			<div
				class="decision__avatar"
				class:pulse={avatarPulse}
				style="background-color: {selectedAvatar?.color ?? '#7C3AED'}"
			>
				<span class="decision__avatar-initials">
					{selectedAvatar ? getInitials(selectedAvatar.name) : '?'}
				</span>
			</div>

			<div class="decision__success-text">
				<h1 class="decision__title">Perfil criado com sucesso!</h1>
				<p class="decision__subtitle">
					Ola, {selectedAvatar?.name.split(' ')[0] ?? 'Usuario'}! Seu perfil esta pronto para usar.
				</p>
			</div>

			<div class="decision__divider">
				<span>O que voce gostaria de fazer agora?</span>
			</div>
		</section>

		<!-- Decision Cards -->
		<section class="decision__options">
			<!-- Option 1: Create Planner (Featured) -->
			<GlassCard class="decision__card decision__card--featured">
				<div class="decision__card-content">
					<div class="decision__card-icon decision__card-icon--primary">
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="3" y="3" width="18" height="18" rx="2"/>
							<line x1="12" y1="8" x2="12" y2="16"/>
							<line x1="8" y1="12" x2="16" y2="12"/>
						</svg>
					</div>

					<div class="decision__card-text">
						<h2 class="decision__card-title">Criar meu proprio planner</h2>
						<p class="decision__card-desc">
							Inicie um novo grupo financeiro e convide outras pessoas para participar
						</p>
					</div>

					<GlassButton
						variant="primary"
						size="lg"
						onclick={handleCreatePlanner}
						class="decision__card-btn"
					>
						Continuar
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M5 12h14M12 5l7 7-7 7"/>
						</svg>
					</GlassButton>
				</div>
			</GlassCard>

			<!-- Divider -->
			<div class="decision__or">
				<span>ou</span>
			</div>

			<!-- Option 2: Join Existing -->
			<GlassCard class="decision__card decision__card--secondary">
				<div class="decision__card-content">
					<div class="decision__card-icon decision__card-icon--secondary">
						<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
							<circle cx="9" cy="7" r="4"/>
							<path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
							<path d="M16 3.13a4 4 0 0 1 0 7.75"/>
						</svg>
					</div>

					<div class="decision__card-text">
						<h2 class="decision__card-title">Participar de um planner existente</h2>
						<p class="decision__card-desc">
							Alguem ja te convidou? Junte-se a um grupo existente como convidado
						</p>
					</div>

					<GlassButton
						variant="secondary"
						size="lg"
						onclick={handleBackToMenu}
						class="decision__card-btn"
					>
						Voltar ao Menu
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M3 12h18M3 6h18M3 18h18"/>
						</svg>
					</GlassButton>
				</div>
			</GlassCard>

			<!-- Help text -->
			<p class="decision__hint">
				Voce pode criar um planner a qualquer momento em "Meus Perfis"
			</p>
		</section>
	</div>

	<!-- Background decorations -->
	<div class="decision__bg-decoration decision__bg-decoration--1"></div>
	<div class="decision__bg-decoration decision__bg-decoration--2"></div>
</div>

<style>
	.decision {
		min-height: 100vh;
		display: flex;
		justify-content: center;
		padding: 24px;
		background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
		position: relative;
		overflow: hidden;
		opacity: 0;
		transform: translateY(20px);
		transition: opacity 0.6s ease, transform 0.6s ease;
	}

	.decision.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.decision__container {
		width: 100%;
		max-width: 520px;
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
	}

	/* Header */
	.decision__header {
		margin-bottom: 24px;
	}

	.decision__back-btn {
		width: 44px;
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 12px;
		color: rgba(255, 255, 255, 0.7);
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.decision__back-btn:hover {
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.2);
		color: rgba(255, 255, 255, 0.95);
		transform: translateX(-2px);
	}

	/* Success Section */
	.decision__success {
		text-align: center;
		margin-bottom: 40px;
	}

	.decision__avatar {
		width: 100px;
		height: 100px;
		border-radius: 50%;
		margin: 0 auto 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow:
			0 8px 32px rgba(0, 0, 0, 0.3),
			inset 0 2px 4px rgba(255, 255, 255, 0.1);
		transition: transform 0.3s ease, box-shadow 0.3s ease;
	}

	.decision__avatar.pulse {
		animation: avatarPulse 0.6s ease-out;
	}

	@keyframes avatarPulse {
		0% { transform: scale(0.8); opacity: 0; }
		50% { transform: scale(1.05); }
		100% { transform: scale(1); opacity: 1; }
	}

	.decision__avatar-initials {
		font-size: 40px;
		font-weight: 700;
		color: white;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
	}

	.decision__title {
		font-size: 28px;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.95);
		margin: 0 0 8px 0;
		background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.decision__subtitle {
		font-size: 16px;
		color: rgba(255, 255, 255, 0.6);
		margin: 0;
	}

	.decision__divider {
		margin-top: 32px;
		padding-top: 32px;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}

	.decision__divider span {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.4);
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	/* Options Section */
	.decision__options {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* Cards */
	:global(.decision__card) {
		background: rgba(255, 255, 255, 0.05) !important;
		border: 1px solid rgba(255, 255, 255, 0.1) !important;
		border-radius: 20px !important;
		padding: 28px !important;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
	}

	:global(.decision__card:hover) {
		transform: translateY(-2px);
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3) !important;
	}

	:global(.decision__card--featured) {
		background: linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(124, 58, 237, 0.05) 100%) !important;
		border-color: rgba(124, 58, 237, 0.3) !important;
	}

	:global(.decision__card--featured:hover) {
		border-color: rgba(124, 58, 237, 0.5) !important;
		box-shadow: 0 8px 32px rgba(124, 58, 237, 0.2) !important;
	}

	:global(.decision__card--secondary) {
		background: rgba(255, 255, 255, 0.03) !important;
		border-color: rgba(255, 255, 255, 0.08) !important;
	}

	:global(.decision__card--secondary:hover) {
		border-color: rgba(255, 255, 255, 0.15) !important;
	}

	.decision__card-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 16px;
	}

	.decision__card-icon {
		width: 64px;
		height: 64px;
		border-radius: 16px;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: transform 0.3s ease;
	}

	.decision__card-icon--primary {
		background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);
		color: white;
		box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
	}

	.decision__card-icon--secondary {
		background: rgba(255, 255, 255, 0.08);
		color: rgba(255, 255, 255, 0.7);
	}

	:global(.decision__card:hover .decision__card-icon) {
		transform: scale(1.05);
	}

	.decision__card-text {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.decision__card-title {
		font-size: 18px;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.95);
		margin: 0;
	}

	.decision__card-desc {
		font-size: 14px;
		color: rgba(255, 255, 255, 0.5);
		line-height: 1.5;
		margin: 0;
	}

	:global(.decision__card-btn) {
		width: 100%;
		margin-top: 8px;
	}

	/* OR Divider */
	.decision__or {
		display: flex;
		align-items: center;
		gap: 16px;
		color: rgba(255, 255, 255, 0.3);
		font-size: 14px;
		font-weight: 500;
	}

	.decision__or::before,
	.decision__or::after {
		content: '';
		flex: 1;
		height: 1px;
		background: rgba(255, 255, 255, 0.1);
	}

	/* Hint */
	.decision__hint {
		text-align: center;
		font-size: 13px;
		color: rgba(255, 255, 255, 0.4);
		margin: 8px 0 0 0;
	}

	/* Background Decorations */
	.decision__bg-decoration {
		position: fixed;
		border-radius: 50%;
		filter: blur(80px);
		opacity: 0.3;
		pointer-events: none;
		z-index: 0;
	}

	.decision__bg-decoration--1 {
		width: 400px;
		height: 400px;
		top: -100px;
		left: -100px;
		background: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);
		animation: float 8s ease-in-out infinite;
	}

	.decision__bg-decoration--2 {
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
		.decision {
			padding: 16px;
		}

		.decision__avatar {
			width: 80px;
			height: 80px;
		}

		.decision__avatar-initials {
			font-size: 32px;
		}

		.decision__title {
			font-size: 24px;
		}

		:global(.decision__card) {
			padding: 20px !important;
		}
	}
</style>
