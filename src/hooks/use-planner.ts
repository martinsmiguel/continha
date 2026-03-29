/**
 * usePlanner Hook
 *
 * Custom hook for planner store with convenient selectors.
 */

import { usePlannerStore } from '../stores/planner-store'

export function usePlanner() {
  const planners = usePlannerStore(state => state.planners)
  const selectedPlanner = usePlannerStore(state => state.selectedPlanner)
  const loading = usePlannerStore(state => state.loading)
  const error = usePlannerStore(state => state.error)
  const isFileLocked = usePlannerStore(state => state.isFileLocked)
  const loadByAvatar = usePlannerStore(state => state.loadByAvatar)
  const create = usePlannerStore(state => state.create)
  const select = usePlannerStore(state => state.select)
  const deletePlanner: (id: string) => Promise<boolean> = usePlannerStore(state => state.delete)
  const unload = usePlannerStore(state => state.unload)
  const loadSelected = usePlannerStore(state => state.loadSelected)
  const clearError = usePlannerStore(state => state.clearError)
  const reset = usePlannerStore(state => state.reset)

  return {
    planners,
    selectedPlanner,
    loading,
    error,
    isFileLocked,
    loadByAvatar,
    create,
    select,
    deletePlanner,
    unload,
    loadSelected,
    clearError,
    reset,
  }
}

export function useSelectedPlanner() {
  return usePlannerStore(state => state.selectedPlanner)
}

export function usePlannersCount() {
  return usePlannerStore(state => state.planners.length)
}
