/**
 * useApp Hook
 *
 * Custom hook for app store with convenient selectors.
 */

import { useAppStore } from '../stores/app-store'
import type { AppState } from '../stores/app-store'

export function useApp() {
  const current = useAppStore(state => state.current)
  const getCurrentState = useAppStore(state => state.getCurrentState)
  const getHomeRoute = useAppStore(state => state.getHomeRoute)
  const enforceAppState = useAppStore(state => state.enforceAppState)
  const isPublicRoute = useAppStore(state => state.isPublicRoute)
  const isOnboardingOnlyRoute = useAppStore(state => state.isOnboardingOnlyRoute)
  const getNextStepSuggestion = useAppStore(state => state.getNextStepSuggestion)
  const getStateDescription = useAppStore(state => state.getStateDescription)

  return {
    current,
    getCurrentState,
    getHomeRoute,
    enforceAppState,
    isPublicRoute,
    isOnboardingOnlyRoute,
    getNextStepSuggestion,
    getStateDescription,
  }
}

export function useAppState(): AppState {
  return useAppStore(state => state.current)
}

export function useOnboardingComplete() {
  return useAppStore(state => state.getCurrentState() === 'READY')
}

export function useOnboardingStep() {
  const state = useAppStore(state => state.getCurrentState())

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

export function useOnboardingProgress() {
  const state = useAppStore(state => state.getCurrentState())
  const step = useOnboardingStep()

  if (state === 'READY') return 100
  if (step === 0) return 0
  return Math.round((step / 3) * 100)
}
