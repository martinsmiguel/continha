<script lang="ts">
/**
 * Welcome Page - Entry Point
 *
 * Simple, focused entry point with single action.
 * User always clicks "ENTRAR" and goes to Menu.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { goto } from '$app/navigation';
import { browser } from '$app/environment';

// Animation states
let logoVisible = $state(false);
let contentVisible = $state(false);

// Trigger animations on mount
$effect(() => {
	if (browser) {
		setTimeout(() => (logoVisible = true), 100);
		setTimeout(() => (contentVisible = true), 300);
	}
});

function handleEnter() {
	// Fluxo Netflix: vai para seletor de perfis em vez de menu direto
	goto('/launcher');
}

function handleImport() {
	// ISSUE-IMPORT-001: Implement .planner file import
	console.log('Import existing .planner file');
}
</script>

<div class="welcome">
	<div class="welcome__content">
		<!-- Logo Section -->
		<div class="welcome__logo-section" class:visible={logoVisible}>
			<div class="welcome__logo">
				<svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
					<rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.5" class="welcome__logo-icon"/>
					<path d="M7 9L12 14L17 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
					<circle cx="18" cy="7" r="1.5" fill="#14B8A6"/>
				</svg>
			</div>
			<h1 class="welcome__title">CONTINHA</h1>
			<p class="welcome__tagline">Planejador financeiro pessoal e colaborativo</p>
		</div>

		<!-- Actions Section -->
		<div class="welcome__actions" class:visible={contentVisible}>
			<button class="welcome__enter-btn" onclick={handleEnter}>
				<span>ENTRAR</span>
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M5 12h14M12 5l7 7-7 7"/>
				</svg>
			</button>

			<button class="welcome__import-btn" onclick={handleImport}>
				Importar arquivo .planner
			</button>
		</div>
	</div>

  <!-- Background Decoration -->
  <div class="welcome__bg-decoration welcome__bg-decoration--1"></div>
  <div class="welcome__bg-decoration welcome__bg-decoration--2"></div>
</div>

<style>
  .welcome {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  .welcome__content {
    width: 100%;
    max-width: 480px;
    text-align: center;
    position: relative;
    z-index: 1;
  }

  /* Logo Section */
  .welcome__logo-section {
    margin-bottom: 48px;
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }

  .welcome__logo-section.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .welcome__logo {
    width: 120px;
    height: 120px;
    margin: 0 auto 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(20, 184, 166, 0.2) 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 32px;
    backdrop-filter: blur(20px);
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }

  .welcome__logo svg {
    width: 64px;
    height: 64px;
    color: rgba(255, 255, 255, 0.95);
  }

.welcome__logo-icon {
		animation: pulse 2s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.7; }
	}

	.welcome__title {
		font-size: 48px;
		font-weight: 700;
		margin: 0 0 12px 0;
		background: linear-gradient(135deg, #7C3AED 0%, #14B8A6 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		letter-spacing: -0.02em;
	}

	.welcome__tagline {
		font-size: 16px;
		color: rgba(255, 255, 255, 0.6);
		margin: 0 0 48px 0;
		font-weight: 400;
	}

	/* Actions Section */
	.welcome__actions {
		opacity: 0;
		transform: translateY(20px);
		transition: opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s;
	}

	.welcome__actions.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.welcome__enter-btn {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding: 20px 32px;
		background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);
		border: none;
		border-radius: 16px;
		color: white;
		font-size: 18px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
		margin-bottom: 24px;
	}

	.welcome__enter-btn:hover {
		background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(124, 58, 237, 0.5);
	}

	.welcome__enter-btn:active {
		transform: translateY(0);
	}

	.welcome__enter-btn svg {
		transition: transform 0.3s ease;
	}

	.welcome__enter-btn:hover svg {
		transform: translateX(4px);
	}

	.welcome__import-btn {
		width: 100%;
		padding: 12px;
		background: transparent;
		border: none;
		color: rgba(255, 255, 255, 0.5);
		font-size: 14px;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.welcome__import-btn:hover {
		color: rgba(255, 255, 255, 0.8);
		text-decoration: underline;
	}

  /* Background Decorations */
  .welcome__bg-decoration {
    position: fixed;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.5;
    pointer-events: none;
    z-index: 0;
  }

  .welcome__bg-decoration--1 {
    width: 400px;
    height: 400px;
    top: -100px;
    left: -100px;
    background: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);
    animation: float 8s ease-in-out infinite;
  }

  .welcome__bg-decoration--2 {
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
</style>
