/**
 * Planner Store (Zustand)
 *
 * Manages planner/save file state.
 * Handles planner selection, loading, and switching.
 * Uses Tauri backend commands for file-based planner management.
 * Migrated from Svelte store to Zustand.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Planner, PlannerId, AvatarId } from '../lib/types'

// =============================================================================
// STATE
// =============================================================================

interface PlannerState {
  planners: Planner[]
  selectedPlanner: Planner | null
  loading: boolean
  error: string | null
  isFileLocked: boolean
}

interface PlannerActions {
  loadByAvatar: (avatarId: AvatarId) => Promise<void>
  create: (name: string, avatarId: AvatarId, avatarName: string, avatarEmail?: string) => Promise<Planner | null>
  select: (planner: Planner) => Promise<boolean>
  delete: (id: PlannerId) => Promise<boolean>
  unload: () => Promise<void>
  loadSelected: () => Promise<void>
  clearError: () => void
  reset: () => void
}

type PlannerStore = PlannerState & PlannerActions

const initialState: PlannerState = {
  planners: [],
  selectedPlanner: null,
  loading: false,
  error: null,
  isFileLocked: false,
}

// =============================================================================
// STORE
// =============================================================================

export const usePlannerStore = create<PlannerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadByAvatar: async (_avatarId: AvatarId) => {
        set({ loading: true, error: null })

        try {
          // TODO: Integrate with Tauri commands
          // const result = await tauri.listPlanners(avatarId)
          
          // For now, use mock data
          const planners: Planner[] = []

          set({
            planners,
            loading: false,
          })
        } catch (error) {
          console.error('Failed to load planners:', error)
          set({
            planners: [],
            loading: false,
            error: error instanceof Error ? error.message : 'Failed to load planners',
          })
        }
      },

      create: async (name: string, avatarId: AvatarId, _avatarName: string, _avatarEmail?: string) => {
        set({ loading: true, error: null })

        try {
          // TODO: Integrate with Tauri commands
          // const result = await tauri.createPlanner({ name, avatarId, avatarName, avatarEmail })
          
          // For now, use mock data
          const planner: Planner = {
            id: crypto.randomUUID(),
            name,
            filePath: `/path/to/${name}.planner`,
            avatarId,
            totalBalance: 0,
            memberCount: 1,
            transactionCount: 0,
            lastAccessedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            isLoaded: true,
          }

          set(state => ({
            planners: [...state.planners, planner],
            selectedPlanner: planner,
            isFileLocked: true,
            loading: false,
          }))

          localStorage.setItem('continha_selected_planner', planner.id)
          localStorage.setItem('continha_current_avatar', planner.avatarId)

          return planner
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : 'Failed to create planner',
          })
          return null
        }
      },

      select: async (planner: Planner) => {
        set({ loading: true, error: null })

        try {
          // TODO: Integrate with Tauri commands
          // const result = await tauri.loadPlannerDb(planner.filePath)
          
          set(state => {
            const updatedPlanner = {
              ...planner,
              lastAccessedAt: new Date().toISOString(),
              isLoaded: true,
            }

            const newPlanners = state.planners.map(p =>
              p.id === planner.id ? updatedPlanner : p
            )

            return {
              ...state,
              planners: newPlanners,
              selectedPlanner: updatedPlanner,
              isFileLocked: true,
              loading: false,
            }
          })

          localStorage.setItem('continha_selected_planner', planner.id)
          localStorage.setItem('continha_current_avatar', planner.avatarId)

          return true
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : 'Failed to select planner',
          })
          return false
        }
      },

      delete: async (id: PlannerId) => {
        const planner = get().planners.find(p => p.id === id)
        if (!planner) return false

        try {
          // TODO: Integrate with Tauri commands
          // const result = await tauri.deletePlanner(planner.name)
          
          set(state => ({
            planners: state.planners.filter(p => p.id !== id),
            selectedPlanner: state.selectedPlanner?.id === id
              ? null
              : state.selectedPlanner,
          }))

          return true
        } catch (error) {
          return false
        }
      },

      unload: async () => {
        set(state => {
          localStorage.removeItem('continha_selected_planner')
          return {
            ...state,
            selectedPlanner: null,
            isFileLocked: false,
          }
        })
      },

      loadSelected: async () => {
        const selectedId = localStorage.getItem('continha_selected_planner')
        if (!selectedId) return

        const currentState = get()
        const selected = currentState.planners.find(p => p.id === selectedId)

        if (selected) {
          try {
            // TODO: Integrate with Tauri commands
            // const result = await tauri.loadPlannerDb(selected.filePath)
            
            set(state => ({
              ...state,
              selectedPlanner: { ...selected, isLoaded: true },
              isFileLocked: true,
            }))
          } catch (error) {
            console.error('Failed to load selected planner:', error)
          }
        }
      },

      clearError: () => {
        set({ error: null })
      },

      reset: () => {
        localStorage.removeItem('continha_selected_planner')
        localStorage.removeItem('continha_current_avatar')
        set(initialState)
      },
    }),
    {
      name: 'continha-planners',
      partialize: (state) => ({
        planners: state.planners,
        selectedPlanner: state.selectedPlanner,
      }),
    }
  )
)

// =============================================================================
// SELECTORS
// =============================================================================

export const plannersCount = () => usePlannerStore.getState().planners.length

export const hasSelectedPlanner = () => usePlannerStore.getState().selectedPlanner !== null

export const isPlannerLoaded = () => usePlannerStore.getState().selectedPlanner?.isLoaded ?? false
