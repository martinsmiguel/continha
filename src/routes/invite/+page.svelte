<script lang="ts">
/**
 * Invite Page - Accept Invitations
 *
 * ADR-009: Tela para aceitar convites de outros usuarios.
 * Permite participar de planners existentes sem criar um proprio.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 * @see docs/adrs/008-multi-user-planner-system.md
 */

import { goto } from '$app/navigation';
import { browser } from '$app/environment';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';

// Form state
let inviteToken = $state('');
let loading = $state(false);
let error = $state('');
let success = $state(false);

// Animation
let isVisible = $state(false);

$effect(() => {
	if (browser) {
		setTimeout(() => (isVisible = true), 100);
	}
});

async function handleAcceptInvite() {
	if (!inviteToken.trim()) {
		error = 'Por favor, insira o codigo do convite';
		return;
	}

	loading = true;
	error = '';

	try {
		// ISSUE-INVITE-001: Implementar comando Tauri para aceitar convite
		// const result = await acceptInvitation(inviteToken.trim());
		console.log('Aceitando convite:', inviteToken.trim());

		// Simulacao - remover quando implementar backend
		await new Promise(resolve => setTimeout(resolve, 1000));

		success = true;
		setTimeout(() => {
			goto('/');
		}, 1500);
	} catch (err) {
		error = err instanceof Error ? err.message : 'Erro ao aceitar convite';
	} finally {
		loading = false;
	}
}

function handleBackToMenu() {
	goto('/menu');
}
</script>

<div class="invite" class:visible={isVisible}>
	<div class="invite__container">
		<!-- Header -->
		<header class="invite__header">
			<button class="invite__back-btn" onclick={handleBackToMenu} aria-label="Voltar ao Menu">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M3 12h18M3 6h18M3 18h18"/>
				</svg>
				Voltar ao Menu
			</button>
		</header>

		<!-- Content -->
		<main class="invite__content">
			<div class="invite__icon">
				<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
					<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
					<polyline points="22,6 12,13 2,6"/>
				</svg>
			</div>

			<h1 class="invite__title">Participar de um Planner</h1>
			<p class="invite__subtitle">
				Voce recebeu um convite? Insira o codigo abaixo para participar de um planner existente.
			</p>

			{#if success}
				<div class="invite__success">
					<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#14B8A6" stroke-width="2">
						<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
						<polyline points="22,4 12,14.01 9,11.01"/>
					</svg>
					<h2 class="invite__success-title">Convite aceito!</h2>
					<p class="invite__success-text">Redirecionando para o planner...</p>
				</div>
			{:else}
				<GlassCard class="invite__form-card">
					<form class="invite__form" onsubmit={(e) => { e.preventDefault(); handleAcceptInvite(); }}>
						<div class="invite__field">
							<label for="inviteToken" class="invite__label">
								Codigo do Convite
							</label>
							<input
								id="inviteToken"
								type="text"
								class="invite__input"
								class:invite__input--error={error}
								placeholder="Cole o codigo aqui..."
								bind:value={inviteToken}
								oninput={() => { if (error) error = ''; }}
								autocomplete="off"
								autofocus
							/>
							{#if error}
								<span class="invite__error">{error}</span>
							{/if}
						</div>

						<div class="invite__actions">
							<GlassButton
								variant="primary"
								size="lg"
								disabled={!inviteToken.trim() || loading}
								onclick={handleAcceptInvite}
							>
								{#if loading}
									<span class="invite__spinner"></span>
									Verificando...
								{:else}
									Aceitar Convite
									<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M5 12h14M12 5l7 7-7 7"/>
									</svg>
								{/if}
							</GlassButton>
						</div>
					</form>
				</GlassCard>

				<div class="invite__help">
					<p class="invite__help-title">Como funciona?</p>
					<ul class="invite__help-list">
						<li>O proprietario do planner gera um codigo de convite</li>
						<li>Voce recebe esse codigo (por email, WhatsApp, etc)</li>
						<li>Cole o codigo acima e clique em "Aceitar"</li>
						<li>Pronto! Voce agora faz parte do planner</li>
					</ul>
				</div>
			{/if}
		</main>
	</div>

	<!-- Background decorations -->
	<div class="invite__bg-decoration invite__bg-decoration--1"></div>
	<div class="invite__bg-decoration invite__bg-decoration--2"></div>
</div>

<style>
	.invite {
		min-height: 100vh;
		padding: 24px;
		display: flex;
		justify-content: center;
		background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
		position: relative;
		overflow: hidden;
		opacity: 0;
		transform: translateY(20px);
		transition: opacity 0.6s ease, transform 0.6s ease;
	}

	.invite.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.invite__container {
		width: 100%;
		max-width: 480px;
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
	}

	/* Header */
	.invite__header {
		margin-bottom: 32px;
	}

	.invite__back-btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 16px;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 10px;
		color: rgba(255, 255, 255, 0.7);
		font-size: 14px;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.invite__back-btn:hover {
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.2);
		color: rgba(255, 255, 255, 0.95);
		transform: translateX(-2px);
	}

	/* Content */
	.invite__content {
		text-align: center;
	}

	.invite__icon {
		width: 100px;
		height: 100px;
		margin: 0 auto 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(20, 184, 166, 0.2) 100%);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 24px;
		color: rgba(255, 255, 255, 0.8);
	}

	.invite__title {
		font-size: 28px;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.95);
		margin: 0 0 12px 0;
	}

	.invite__subtitle {
		font-size: 16px;
		color: rgba(255, 255, 255, 0.5);
		margin: 0 0 32px 0;
		line-height: 1.5;
	}

	/* Success State */
	.invite__success {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding: 48px 32px;
		background: rgba(20, 184, 166, 0.1);
		border: 1px solid rgba(20, 184, 166, 0.3);
		border-radius: 20px;
	}

	.invite__success-title {
		font-size: 24px;
		font-weight: 600;
		color: #14B8A6;
		margin: 0;
	}

	.invite__success-text {
		font-size: 14px;
		color: rgba(255, 255, 255, 0.6);
		margin: 0;
	}

	/* Form */
	:global(.invite__form-card) {
		background: rgba(255, 255, 255, 0.05) !important;
		border: 1px solid rgba(255, 255, 255, 0.1) !important;
		border-radius: 20px !important;
		backdrop-filter: blur(20px) !important;
		padding: 32px !important;
		margin-bottom: 24px;
	}

	.invite__form {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.invite__field {
		display: flex;
		flex-direction: column;
		gap: 8px;
		text-align: left;
	}

	.invite__label {
		font-size: 14px;
		font-weight: 500;
		color: rgba(255, 255, 255, 0.8);
	}

	.invite__input {
		padding: 16px;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 12px;
		color: rgba(255, 255, 255, 0.95);
		font-size: 18px;
		font-family: 'JetBrains Mono', monospace;
		text-align: center;
		letter-spacing: 0.05em;
		transition: all 0.3s ease;
		outline: none;
		text-transform: uppercase;
	}

	.invite__input::placeholder {
		color: rgba(255, 255, 255, 0.3);
		text-transform: none;
	}

	.invite__input:focus {
		border-color: rgba(124, 58, 237, 0.5);
		background: rgba(255, 255, 255, 0.08);
		box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
	}

	.invite__input--error {
		border-color: rgba(248, 113, 113, 0.5);
	}

	.invite__error {
		font-size: 13px;
		color: #F87171;
		text-align: center;
	}

	.invite__actions {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	/* Loading Spinner */
	.invite__spinner {
		width: 20px;
		height: 20px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: white;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	/* Help Section */
	.invite__help {
		text-align: left;
		padding: 24px;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 16px;
	}

	.invite__help-title {
		font-size: 14px;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.7);
		margin: 0 0 12px 0;
	}

	.invite__help-list {
		margin: 0;
		padding-left: 20px;
		color: rgba(255, 255, 255, 0.5);
		font-size: 13px;
		line-height: 1.8;
	}

	.invite__help-list li {
		margin-bottom: 4px;
	}

	/* Background Decorations */
	.invite__bg-decoration {
		position: fixed;
		border-radius: 50%;
		filter: blur(80px);
		opacity: 0.3;
		pointer-events: none;
		z-index: 0;
	}

	.invite__bg-decoration--1 {
		width: 400px;
		height: 400px;
		top: -100px;
		left: -100px;
		background: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);
		animation: float 8s ease-in-out infinite;
	}

	.invite__bg-decoration--2 {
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
		.invite {
			padding: 16px;
		}

		.invite__title {
			font-size: 24px;
		}

		.invite__icon {
			width: 80px;
			height: 80px;
		}

		:global(.invite__form-card) {
			padding: 20px !important;
		}
	}
</style>
