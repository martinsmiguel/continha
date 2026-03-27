<script lang="ts">
/**
 * Wizard Create Page - Decoupled Onboarding
 *
 * ADR-009: Wizard desacoplado que permite:
 * 1. Criar perfil (obrigatorio)
 * 2. Criar planner (opcional - pode pular)
 *
 * Diferente do onboarding antigo, este wizard permite
 * voltar ao menu a qualquer momento e nao forca criacao.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { goto } from '$app/navigation';
import { browser } from '$app/environment';
import { avatarStore, plannerStore, membersStore } from '$lib/stores';
import GlassCard from '$lib/components/base/GlassCard.svelte';
import GlassButton from '$lib/components/base/GlassButton.svelte';

// Wizard state
let currentStep = $state(1);
let totalSteps = $state(2);

// Step 1: Avatar form
let name = $state('');
let email = $state('');
let selectedColor = $state(generateRandomColor());
let nameError = $state('');

// Step 2: Planner form
let plannerName = $state('');
let plannerError = $state('');

// Loading and error states
let loading = $state(false);
let error = $state('');

// Animation
let isVisible = $state(false);

// Check if avatar already selected
let hasExistingAvatar = $derived($avatarStore.selectedAvatar !== null);

// If avatar already selected, skip to step 2
$effect(() => {
	if (browser && hasExistingAvatar) {
		currentStep = 2;
	}
});

$effect(() => {
	if (browser) {
		setTimeout(() => (isVisible = true), 100);
	}
});

function generateRandomColor(): string {
	const colors = [
		'#7C3AED', '#14B8A6', '#F87171', '#60A5FA',
		'#FBBF24', '#A78BFA', '#34D399', '#F472B6',
	];
	return colors[Math.floor(Math.random() * colors.length)];
}

function validateName(): boolean {
	const trimmed = name.trim();
	if (trimmed.length === 0) {
		nameError = 'Nome e obrigatorio';
		return false;
	}
	if (trimmed.length < 2) {
		nameError = 'Nome deve ter pelo menos 2 caracteres';
		return false;
	}
	nameError = '';
	return true;
}

function validatePlannerName(): boolean {
	const trimmed = plannerName.trim();
	if (trimmed.length === 0) {
		plannerError = 'Nome do planner e obrigatorio';
		return false;
	}
	if (trimmed.length < 2) {
		plannerError = 'Nome deve ter pelo menos 2 caracteres';
		return false;
	}
	plannerError = '';
	return true;
}

function getInitials(nameStr: string): string {
	return nameStr
		.split(' ')
		.map(word => word[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();
}

async function handleCreateAvatar() {
	if (!validateName()) return;

	loading = true;
	error = '';

	try {
		const avatar = await avatarStore.create({
			name: name.trim(),
			email: email.trim() || undefined,
			color: selectedColor,
		});

		if (avatar) {
			await avatarStore.select(avatar);
			currentStep = 2;
		} else {
			error = 'Erro ao criar perfil';
		}
	} catch (err) {
		error = err instanceof Error ? err.message : 'Erro ao criar perfil';
	} finally {
		loading = false;
	}
}

async function handleCreatePlanner() {
	if (!validatePlannerName()) return;

	const selectedAvatar = $avatarStore.selectedAvatar;
	if (!selectedAvatar) {
		error = 'Nenhum perfil selecionado';
		return;
	}

	loading = true;
	error = '';

	try {
		const planner = await plannerStore.create(
			plannerName.trim(),
			selectedAvatar.id,
			selectedAvatar.name,
			selectedAvatar.email || undefined
		);

		if (planner) {
			// Create member from avatar
			await membersStore.create({
				name: selectedAvatar.name,
				email: selectedAvatar.email || '',
			});

			await plannerStore.select(planner);
			goto('/');
		} else {
			error = 'Erro ao criar planner';
		}
	} catch (err) {
		console.error('[wizard/create] Error creating planner:', err);
		error = err instanceof Error ? err.message : 'Erro ao criar planner';
	} finally {
		loading = false;
	}
}

function handleSkipPlanner() {
	// ADR-009: Pode pular criacao de planner e voltar ao menu
	goto('/menu');
}

function handleBackToMenu() {
	goto('/menu');
}

function handleBack() {
	if (currentStep > 1 && !hasExistingAvatar) {
		currentStep = 1;
	} else {
		goto('/menu');
	}
}

const colorOptions = [
	'#7C3AED', '#14B8A6', '#F87171', '#60A5FA',
	'#FBBF24', '#A78BFA', '#34D399', '#F472B6',
];
</script>

<div class="wizard" class:visible={isVisible}>
	<div class="wizard__container">
		<!-- Header -->
		<header class="wizard__header">
			<div class="wizard__progress">
				<div class="wizard__progress-bar">
					<div
						class="wizard__progress-fill"
						style="width: {(currentStep / totalSteps) * 100}%"
					></div>
				</div>
				<span class="wizard__progress-text">Passo {currentStep} de {totalSteps}</span>
			</div>
			<button class="wizard__back-btn" onclick={handleBack} aria-label="Voltar">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
			</button>
		</header>

		<!-- Step 1: Create Avatar -->
		{#if currentStep === 1}
			<main class="wizard__content">
				<div class="wizard__title-section">
					<h1 class="wizard__title">Quem vai usar o Continha?</h1>
					<p class="wizard__subtitle">Crie seu perfil para comecar</p>
				</div>

				<!-- Avatar Preview -->
				<div class="wizard__preview">
					<div
						class="wizard__avatar-preview"
						style="background-color: {name ? selectedColor : '#333'};"
					>
						<span class="wizard__avatar-initials">
							{name ? getInitials(name) : '?'}
						</span>
					</div>
				</div>

				<GlassCard class="wizard__form-card">
					<form class="wizard__form" onsubmit={(e) => { e.preventDefault(); handleCreateAvatar(); }}>
						<!-- Name Field -->
						<div class="wizard__field">
							<label for="name" class="wizard__label">
								Nome <span class="wizard__required">*</span>
							</label>
							<input
								id="name"
								type="text"
								class="wizard__input"
								class:wizard__input--error={nameError}
								placeholder="Ex: Joao Silva"
								bind:value={name}
								oninput={() => { if (nameError) validateName(); }}
								autocomplete="name"
								autofocus
							/>
							{#if nameError}
								<span class="wizard__error">{nameError}</span>
							{/if}
						</div>

						<!-- Email Field -->
						<div class="wizard__field">
							<label for="email" class="wizard__label">
								Email <span class="wizard__optional">(opcional)</span>
							</label>
							<input
								id="email"
								type="email"
								class="wizard__input"
								placeholder="Ex: joao@email.com"
								bind:value={email}
								autocomplete="email"
							/>
						</div>

						<!-- Color Picker -->
						<div class="wizard__field">
							<label class="wizard__label">Cor do avatar</label>
							<div class="wizard__color-grid">
								{#each colorOptions as color}
									<button
										type="button"
										class="wizard__color-btn"
										class:wizard__color-btn--selected={selectedColor === color}
										style="background-color: {color};"
										onclick={() => selectedColor = color}
										aria-label="Selecionar cor"
									>
										{#if selectedColor === color}
											<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
												<polyline points="20,6 9,17 4,12"/>
											</svg>
										{/if}
									</button>
								{/each}
							</div>
						</div>

						<!-- Error -->
						{#if error}
							<div class="wizard__error-message">
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<circle cx="12" cy="12" r="10"/>
									<line x1="12" y1="8" x2="12" y2="12"/>
									<line x1="12" y1="16" x2="12.01" y2="16"/>
								</svg>
								{error}
							</div>
						{/if}

						<!-- Actions -->
						<div class="wizard__actions">
							<GlassButton
								variant="secondary"
								size="lg"
								onclick={handleBackToMenu}
								disabled={loading}
							>
								Voltar ao Menu
							</GlassButton>
							<GlassButton
								variant="primary"
								size="lg"
								disabled={name.trim().length < 2 || loading}
								onclick={handleCreateAvatar}
							>
								{#if loading}
									<span class="wizard__spinner"></span>
									Criando...
								{:else}
									Continuar
									<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M5 12h14M12 5l7 7-7 7"/>
									</svg>
								{/if}
							</GlassButton>
						</div>
					</form>
				</GlassCard>
			</main>
		{/if}

		<!-- Step 2: Create Planner -->
		{#if currentStep === 2}
			<main class="wizard__content">
				<div class="wizard__title-section">
					<h1 class="wizard__title">Crie seu primeiro planner</h1>
					<p class="wizard__subtitle">Um arquivo para organizar suas financas</p>
				</div>

				<GlassCard class="wizard__form-card">
					<form class="wizard__form" onsubmit={(e) => { e.preventDefault(); handleCreatePlanner(); }}>
						<!-- Planner Name Field -->
						<div class="wizard__field">
							<label for="plannerName" class="wizard__label">
								Nome do planner <span class="wizard__required">*</span>
							</label>
							<input
								id="plannerName"
								type="text"
								class="wizard__input"
								class:wizard__input--error={plannerError}
								placeholder="Ex: Financas Pessoais"
								bind:value={plannerName}
								oninput={() => { if (plannerError) validatePlannerName(); }}
								autocomplete="off"
								autofocus
							/>
							{#if plannerError}
								<span class="wizard__error">{plannerError}</span>
							{/if}
						</div>

						<!-- Filename Preview -->
						<div class="wizard__filename-preview">
							<span class="wizard__filename-label">Arquivo:</span>
							<span class="wizard__filename-value">
								{plannerName.trim()
									? `${plannerName.trim().toLowerCase().replace(/\s+/g, '_')}.planner`
									: 'meu_planner.planner'}
							</span>
						</div>

						<!-- Info Box -->
						<div class="wizard__info-box">
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<circle cx="12" cy="12" r="10"/>
								<line x1="12" y1="16" x2="12" y2="12"/>
								<line x1="12" y1="8" x2="12.01" y2="8"/>
							</svg>
							<span>Crie planners separados para grupos diferentes (casa, trabalho, viagem)</span>
						</div>

						<!-- Error -->
						{#if error}
							<div class="wizard__error-message">
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<circle cx="12" cy="12" r="10"/>
									<line x1="12" y1="8" x2="12" y2="12"/>
									<line x1="12" y1="16" x2="12.01" y2="16"/>
								</svg>
								{error}
							</div>
						{/if}

						<!-- Actions -->
						<div class="wizard__actions wizard__actions--step2">
							<GlassButton
								variant="ghost"
								size="lg"
								onclick={handleSkipPlanner}
								disabled={loading}
								class="wizard__skip-btn"
							>
								Pular por enquanto
							</GlassButton>
							<GlassButton
								variant="primary"
								size="lg"
								disabled={plannerName.trim().length < 2 || loading}
								onclick={handleCreatePlanner}
							>
								{#if loading}
									<span class="wizard__spinner"></span>
									Criando...
								{:else}
									Criar Planner
									<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<path d="M5 12h14M12 5l7 7-7 7"/>
									</svg>
								{/if}
							</GlassButton>
						</div>

						<p class="wizard__hint">
							Voce pode criar um planner depois em "Meus Perfis"
						</p>
					</form>
				</GlassCard>
			</main>
		{/if}
	</div>

	<!-- Background decorations -->
	<div class="wizard__bg-decoration wizard__bg-decoration--1"></div>
	<div class="wizard__bg-decoration wizard__bg-decoration--2"></div>
</div>

<style>
	.wizard {
		min-height: 100vh;
		padding: 24px;
		display: flex;
		justify-content: center;
		background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
		position: relative;
		opacity: 0;
		transform: translateY(20px);
		transition: opacity 0.6s ease, transform 0.6s ease;
	}

	.wizard.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.wizard__container {
		width: 100%;
		max-width: 480px;
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
	}

	/* Header */
	.wizard__header {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-bottom: 32px;
		padding-top: 8px;
	}

	.wizard__progress {
		flex: 1;
	}

	.wizard__progress-bar {
		height: 4px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 2px;
		margin-bottom: 8px;
		overflow: hidden;
	}

	.wizard__progress-fill {
		height: 100%;
		background: linear-gradient(90deg, #7C3AED 0%, #14B8A6 100%);
		border-radius: 2px;
		transition: width 0.3s ease;
	}

	.wizard__progress-text {
		font-size: 12px;
		color: rgba(255, 255, 255, 0.5);
	}

	.wizard__back-btn {
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 10px;
		color: rgba(255, 255, 255, 0.7);
		cursor: pointer;
		transition: all 0.3s ease;
		flex-shrink: 0;
	}

	.wizard__back-btn:hover {
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.2);
		color: rgba(255, 255, 255, 0.95);
	}

	/* Content */
	.wizard__content {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	/* Title Section */
	.wizard__title-section {
		text-align: center;
		margin-bottom: 24px;
	}

	.wizard__title {
		font-size: 28px;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.95);
		margin: 0 0 8px 0;
	}

	.wizard__subtitle {
		font-size: 16px;
		color: rgba(255, 255, 255, 0.5);
		margin: 0;
	}

	/* Avatar Preview */
	.wizard__preview {
		display: flex;
		justify-content: center;
		margin-bottom: 32px;
	}

	.wizard__avatar-preview {
		width: 120px;
		height: 120px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow:
			0 8px 32px rgba(0, 0, 0, 0.3),
			inset 0 2px 4px rgba(255, 255, 255, 0.1);
		transition: all 0.3s ease;
	}

	.wizard__avatar-initials {
		font-size: 48px;
		font-weight: 700;
		color: white;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
	}

	/* Form Card */
	:global(.wizard__form-card) {
		background: rgba(255, 255, 255, 0.05) !important;
		border: 1px solid rgba(255, 255, 255, 0.1) !important;
		border-radius: 24px !important;
		backdrop-filter: blur(20px) !important;
		padding: 32px !important;
	}

	.wizard__form {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	/* Fields */
	.wizard__field {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.wizard__label {
		font-size: 14px;
		font-weight: 500;
		color: rgba(255, 255, 255, 0.8);
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.wizard__required {
		color: #F87171;
	}

	.wizard__optional {
		color: rgba(255, 255, 255, 0.4);
		font-weight: 400;
	}

	.wizard__input {
		padding: 12px 16px;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 10px;
		color: rgba(255, 255, 255, 0.95);
		font-size: 16px;
		transition: all 0.3s ease;
		outline: none;
	}

	.wizard__input::placeholder {
		color: rgba(255, 255, 255, 0.3);
	}

	.wizard__input:focus {
		border-color: rgba(124, 58, 237, 0.5);
		background: rgba(255, 255, 255, 0.08);
		box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
	}

	.wizard__input--error {
		border-color: rgba(248, 113, 113, 0.5);
	}

	.wizard__input--error:focus {
		border-color: rgba(248, 113, 113, 0.8);
		box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.1);
	}

	.wizard__error {
		font-size: 12px;
		color: #F87171;
	}

	/* Color Grid */
	.wizard__color-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}

	.wizard__color-btn {
		width: 100%;
		aspect-ratio: 1;
		border-radius: 10px;
		border: 2px solid transparent;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s ease;
		position: relative;
	}

	.wizard__color-btn:hover {
		transform: scale(1.05);
	}

	.wizard__color-btn--selected {
		border-color: white;
		box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.5);
	}

	/* Filename Preview */
	.wizard__filename-preview {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 16px;
		background: rgba(124, 58, 237, 0.05);
		border: 1px solid rgba(124, 58, 237, 0.2);
		border-radius: 10px;
		font-size: 14px;
	}

	.wizard__filename-label {
		color: rgba(255, 255, 255, 0.5);
	}

	.wizard__filename-value {
		color: rgba(255, 255, 255, 0.8);
		font-family: 'JetBrains Mono', monospace;
	}

	/* Info Box */
	.wizard__info-box {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 16px;
		background: rgba(20, 184, 166, 0.05);
		border: 1px solid rgba(20, 184, 166, 0.2);
		border-radius: 10px;
		color: rgba(255, 255, 255, 0.7);
		font-size: 14px;
		line-height: 1.5;
	}

	.wizard__info-box svg {
		flex-shrink: 0;
		color: #14B8A6;
	}

	/* Error Message */
	.wizard__error-message {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 16px;
		background: rgba(248, 113, 113, 0.1);
		border: 1px solid rgba(248, 113, 113, 0.3);
		border-radius: 10px;
		color: #F87171;
		font-size: 14px;
	}

	/* Actions */
	.wizard__actions {
		display: flex;
		gap: 12px;
		margin-top: 8px;
	}

	.wizard__actions--step2 {
		flex-direction: column;
		gap: 12px;
	}

	:global(.wizard__skip-btn) {
		border: 1px solid rgba(255, 255, 255, 0.2) !important;
		color: rgba(255, 255, 255, 0.6) !important;
	}

	:global(.wizard__skip-btn:hover) {
		background: rgba(255, 255, 255, 0.05) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}

	/* Loading Spinner */
	.wizard__spinner {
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

	/* Hint */
	.wizard__hint {
		text-align: center;
		font-size: 13px;
		color: rgba(255, 255, 255, 0.4);
		margin: 0;
	}

	/* Background Decorations */
	.wizard__bg-decoration {
		position: fixed;
		border-radius: 50%;
		filter: blur(80px);
		opacity: 0.3;
		pointer-events: none;
		z-index: 0;
	}

	.wizard__bg-decoration--1 {
		width: 400px;
		height: 400px;
		top: -100px;
		left: -100px;
		background: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);
		animation: float 8s ease-in-out infinite;
	}

	.wizard__bg-decoration--2 {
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
		.wizard {
			padding: 16px;
		}

		:global(.wizard__form-card) {
			padding: 20px !important;
		}

		.wizard__title {
			font-size: 24px;
		}

		.wizard__actions {
			flex-direction: column;
		}
	}
</style>
