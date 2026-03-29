/**
 * App State Store (Zustand)
 *
 * Manages application-level state and navigation flow.
 * Simplified guards - allows free navigation with context.
 * Migrated from Svelte store to Zustand.
 *
 * @see docs/adrs/009-flexible-navigation-architecture.md
 */

import { create } from 'zustand'
import { useAvatarStore } from './avatar-store'
import { usePlannerStore } from './planner-store'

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
export type AppState = 'LOADING' | 'FIRST_LAUNCH' | 'NEEDS_AVATAR' | 'NEEDS_PLANNER' | 'READY'

// =============================================================================
// STATE
// =============================================================================

interface AppStateData {
  current: AppState
}

interface AppActions {
  getCurrentState: () => AppState
  getHomeRoute: () => string
  enforceAppState: (targetPath: string) => string | null
  isPublicRoute: (path: string) => boolean
  isOnboardingOnlyRoute: (path: string) => boolean
  getNextStepSuggestion: () => { label: string; route: string } | null
  getStateDescription: () => string
}

type AppStore = AppStateData & AppActions

// =============================================================================
// CONSTANTS
// =============================================================================

const PUBLIC_ROUTES = ['/welcome', '/menu', '/onboarding', '/profiles', '/planners', '/invite', '/settings', '/wizard']

const ONBOARDING_ONLY_ROUTES = ['/welcome', '/launcher', '/planner-select']

// =============================================================================
// STORE
// =============================================================================

export const useAppStore = create<AppStore>(() => {
  const getCurrentState = (): AppState => {
    const avatarState = useAvatarStore.getState()
    const plannerState = usePlannerStore.getState()

    if (avatarState.loading || plannerState.loading) {
      return 'LOADING'
    }

    if (avatarState.avatars.length === 0) {
      return 'FIRST_LAUNCH'
    }

    if (!avatarState.selectedAvatar) {
      return 'NEEDS_AVATAR'
    }

    if (!plannerState.selectedPlanner) {
      return 'NEEDS_PLANNER'
    }

    return 'READY'
  }

  return {
    current: getCurrentState(),

    getCurrentState,

    getHomeRoute: () => {
      const state = getCurrentState()

      switch (state) {
        case 'FIRST_LAUNCH':
          return '/welcome'
        case 'NEEDS_AVATAR':
          return '/profiles'
        case 'NEEDS_PLANNER':
          return '/menu'
        case 'READY':
          return '/'
        default:
          return '/welcome'
      }
    },

    enforceAppState: (targetPath: string) => {
      const currentState = getCurrentState()

      if (currentState === 'LOADING') {
        return null
      }

      if (targetPath === '/welcome' || targetPath === '/launcher') {
        return null
      }

      if (targetPath === '/menu' && (currentState === 'NEEDS_AVATAR' || currentState === 'FIRST_LAUNCH')) {
        return '/profiles'
      }

      if (targetPath === '/' && currentState !== 'READY') {
        return '/menu'
      }

      if (targetPath === '/menu') {
        if (currentState === 'FIRST_LAUNCH') {
          return '/launcher'
        }
        return null
      }

      return null
    },

    isPublicRoute: (path: string) => {
      return PUBLIC_ROUTES.some((route) => path.startsWith(route))
    },

    isOnboardingOnlyRoute: (path: string) => {
      return ONBOARDING_ONLY_ROUTES.some((route) => route === path)
    },

    getNextStepSuggestion: () => {
      const state = getCurrentState()

      switch (state) {
        case 'FIRST_LAUNCH':
          return { label: 'Começar', route: '/onboarding/avatar' }
        case 'NEEDS_AVATAR':
          return { label: 'Selecionar Perfil', route: '/profiles' }
        case 'NEEDS_PLANNER':
          return { label: 'Selecionar Planner', route: '/planners' }
        case 'READY':
          return null
        default:
          return null
      }
    },

    getStateDescription: () => {
      const state = getCurrentState()

      switch (state) {
        case 'FIRST_LAUNCH':
          return 'Bem-vindo! Vamos configurar seu perfil.'
        case 'NEEDS_AVATAR':
          return 'Selecione um perfil para continuar.'
        case 'NEEDS_PLANNER':
          return 'Escolha ou crie um planner.'
        case 'READY':
          return 'Pronto para usar!'
        default:
          return ''
      }
    },
  }
})

// =============================================================================
// SELECTORS
// =============================================================================

export const isOnboardingComplete = () => useAppStore.getState().getCurrentState() === 'READY'

export const isInOnboarding = () => {
  const state = useAppStore.getState().getCurrentState()
  return state === 'FIRST_LAUNCH' || state === 'NEEDS_AVATAR' || state === 'NEEDS_PLANNER'
}

export const onboardingStep = () => {
  const state = useAppStore.getState().getCurrentState()

  switch (state) {
    case 'FIRST_LAUNCH':
      return 1
    case 'NEEDS_AVATAR':
      return 2
    case 'NEEDS_PLANNER':
      return 3
    case 'READY':
      return 0
    default:
      return 0
  }
}

export const totalOnboardingSteps = 3

export const onboardingProgress = () => {
  const state = useAppStore.getState().getCurrentState()
  const step = onboardingStep()

  if (state === 'READY') return 100
  if (step === 0) return 0
  return Math.round((step / totalOnboardingSteps) * 100)
}
