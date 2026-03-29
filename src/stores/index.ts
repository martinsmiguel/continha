/**
 * Stores Index
 *
 * Central export point for all Zustand stores.
 */

export { useAvatarStore, avatarsCount, activeAvatars, archivedAvatars, hasSelectedAvatar } from './avatar-store'
export { usePlannerStore, plannersCount, hasSelectedPlanner, isPlannerLoaded } from './planner-store'
export { useAppStore, isOnboardingComplete, isInOnboarding, onboardingStep, totalOnboardingSteps, onboardingProgress } from './app-store'
export type { AppState } from './app-store'
