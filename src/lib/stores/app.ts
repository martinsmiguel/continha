/**
 * App State Store
 *
 * Manages application-level state and navigation flow.
 * Simplified guards - allows free navigation with context.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { derived, writable, type Readable, type Writable } from 'svelte/store';

// =============================================================================
// TYPES
// =============================================================================

/**
 * Application state enum
 * - FIRST_LAUNCH: No avatars exist (fresh install)
 * - NEEDS_AVATAR: Avatars exist but none selected
 * - NEEDS_PLANNER: Avatar selected but no planner
 * - READY: Avatar + Planner selected (normal operation)
 */
export type AppState = 'LOADING' | 'FIRST_LAUNCH' | 'NEEDS_AVATAR' | 'NEEDS_PLANNER' | 'READY';

// =============================================================================
// STATE REGISTRY (avoids circular dependencies)
// =============================================================================

interface AvatarState {
	avatars: unknown[];
	selectedAvatar: unknown | null;
	loading: boolean;
}

interface PlannerState {
	planners: unknown[];
	selectedPlanner: unknown | null;
	loading: boolean;
}

// Registry for stores - populated after initial module load
let _avatarStore: Writable<AvatarState> | null = null;
let _plannerStore: Writable<PlannerState> | null = null;

  // Fallback stores that will be replaced - start with loading false
  // so the app doesn't get stuck in "Carregando..." before stores are registered
const fallbackAvatarStore: Writable<AvatarState> = writable({
  avatars: [],
  selectedAvatar: null,
  loading: false
});

const fallbackPlannerStore: Writable<PlannerState> = writable({
  planners: [],
  selectedPlanner: null,
  loading: false
});

/**
 * Register the avatar store (called by avatar.ts)
 */
export function registerAvatarStore(store: Writable<AvatarState>): void {
	_avatarStore = store;
}

/**
 * Register the planner store (called by planner.ts)
 */
export function registerPlannerStore(store: Writable<PlannerState>): void {
	_plannerStore = store;
}

/**
 * Get the avatar store (with fallback)
 */
function getAvatarStore(): Writable<AvatarState> {
	return _avatarStore ?? fallbackAvatarStore;
}

/**
 * Get the planner store (with fallback)
 */
function getPlannerStore(): Writable<PlannerState> {
	return _plannerStore ?? fallbackPlannerStore;
}

// =============================================================================
// DERIVED STORES
// =============================================================================

/**
 * Current application state based on avatar and planner stores
 */
export const appState: Readable<AppState> = derived(
  [getAvatarStore(), getPlannerStore()],
  ([$avatar, $planner]) => {
    // Wait for loading to complete
    if ($avatar.loading || $planner.loading) {
      return 'LOADING';
    }

    // No avatars exist - first time using app
    if ($avatar.avatars.length === 0) {
      return 'FIRST_LAUNCH';
    }

    // Has avatars but none selected
    if (!$avatar.selectedAvatar) {
      return 'NEEDS_AVATAR';
    }

    // Has selected avatar but no planner selected
    if (!$planner.selectedPlanner) {
      return 'NEEDS_PLANNER';
    }

    // All requirements met
    return 'READY';
  }
);

/**
 * Whether onboarding is complete
 */
export const isOnboardingComplete: Readable<boolean> = derived(
	appState,
	($state) => $state === 'READY'
);

/**
 * Whether user is in onboarding flow
 */
export const isInOnboarding: Readable<boolean> = derived(
	appState,
	($state) => $state === 'FIRST_LAUNCH' || $state === 'NEEDS_AVATAR' || $state === 'NEEDS_PLANNER'
);

/**
 * Current onboarding step number (0-3)
 * 0: Not in onboarding (READY)
 * 1: FIRST_LAUNCH
 * 2: NEEDS_AVATAR
 * 3: NEEDS_PLANNER
 */
export const onboardingStep: Readable<number> = derived(
	appState,
	($state) => {
		switch ($state) {
			case 'FIRST_LAUNCH':
				return 1;
			case 'NEEDS_AVATAR':
				return 2;
			case 'NEEDS_PLANNER':
				return 3;
			case 'READY':
				return 0;
			default:
				return 0;
		}
	}
);

/**
 * Total onboarding steps
 */
export const totalOnboardingSteps = 3;

/**
 * Onboarding progress percentage (0-100)
 */
export const onboardingProgress: Readable<number> = derived(
	[appState, onboardingStep],
	([$state, $step]) => {
		if ($state === 'READY') return 100;
		if ($step === 0) return 0;
		return Math.round(($step / totalOnboardingSteps) * 100);
	}
);

// =============================================================================
// ROUTE GUARDS
// =============================================================================

/**
 * Public routes that don't require authentication/setup
 */
export const PUBLIC_ROUTES = ['/welcome', '/menu', '/onboarding', '/profiles', '/planners', '/invite', '/settings', '/wizard'];

/**
 * Routes blocked when app is READY (onboarding only)
 */
export const ONBOARDING_ONLY_ROUTES = ['/welcome', '/launcher', '/planner-select'];

/**
 * Check if a route is public (accessible in any state)
 */
export function isPublicRoute(path: string): boolean {
	return PUBLIC_ROUTES.some((route) => path.startsWith(route));
}

/**
 * Check if a route is onboarding-only (blocked when READY)
 */
export function isOnboardingOnlyRoute(path: string): boolean {
	return ONBOARDING_ONLY_ROUTES.some((route) => path === route);
}

/**
 * Check if navigation should be redirected
 *
 * ADR-009: Fluxo Netflix - sempre redireciona para launcher se nao tem avatar
 * - Menu so acessivel com avatar selecionado
 * - Dashboard requer READY state
 * - Launcher sempre acessivel
 *
 * @param currentState - Current app state
 * @param targetPath - Path user is trying to navigate to
 * @returns Redirect path or null if navigation is allowed
 */
export function enforceAppState(currentState: AppState, targetPath: string): string | null {
	// Don't redirect while loading
	if (currentState === 'LOADING') {
		return null;
	}

	// Welcome e launcher sempre acessiveis
	if (targetPath === '/welcome' || targetPath === '/launcher') {
		return null;
	}

	// ADR-009: Fluxo Netflix - navegacao simplificada
	// Menu sempre acessivel quando tem avatar (NEEDS_PLANNER ou READY)
	if (targetPath === '/menu' && (currentState === 'NEEDS_AVATAR' || currentState === 'FIRST_LAUNCH')) {
		return '/launcher';
	}

	// Dashboard requires READY state (planner selecionado)
	if (targetPath === '/' && currentState !== 'READY') {
		return '/menu';
	}

	// Menu sempre permitido exceto quando em estado inicial (FIRST_LAUNCH sem avatars)
	// Isso permite navegacao do launcher para menu apos selecionar avatar
	if (targetPath === '/menu') {
		// So bloqueia se nao tem NENHUM avatar no sistema
		if (currentState === 'FIRST_LAUNCH') {
			return '/launcher';
		}
		return null;
	}

	// All other routes are freely accessible
	return null;
}

/**
 * Get the home route based on current app state
 *
 * ADR-009: Updated to use new flexible navigation routes
 * - NEEDS_AVATAR -> /profiles (seletor de perfis)
 * - NEEDS_PLANNER -> /menu (usuario pode escolher criar ou participar)
 */
export function getHomeRoute(state: AppState): string {
	switch (state) {
		case 'FIRST_LAUNCH':
			return '/welcome';
		case 'NEEDS_AVATAR':
			return '/profiles';  // Atualizado: launcher renomeado para profiles
		case 'NEEDS_PLANNER':
			return '/menu';  // Atualizado: menu em vez de planner-select obrigatorio
		case 'READY':
			return '/';
		default:
			return '/welcome';
	}
}

// =============================================================================
// NAVIGATION HELPERS
// =============================================================================

/**
 * Get suggested next step for current state
 */
export function getNextStepSuggestion(state: AppState): { label: string; route: string } | null {
	switch (state) {
		case 'FIRST_LAUNCH':
			return { label: 'Começar', route: '/onboarding/avatar' };
		case 'NEEDS_AVATAR':
			return { label: 'Selecionar Perfil', route: '/launcher' };
		case 'NEEDS_PLANNER':
			return { label: 'Selecionar Planner', route: '/planner-select' };
		case 'READY':
			return null;
		default:
			return null;
	}
}

/**
 * Get current step description
 */
export function getStateDescription(state: AppState): string {
	switch (state) {
		case 'FIRST_LAUNCH':
			return 'Bem-vindo! Vamos configurar seu perfil.';
		case 'NEEDS_AVATAR':
			return 'Selecione um perfil para continuar.';
		case 'NEEDS_PLANNER':
			return 'Escolha ou crie um planner.';
		case 'READY':
			return 'Pronto para usar!';
		default:
			return '';
	}
}
