import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Planner, PlannerId, AvatarId } from '../lib/types'
import * as tauri from '../services/tauri'
import type { PlannerInfo } from '../services/tauri'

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

function plannerInfoToPlanner(info: PlannerInfo, isLoaded: boolean = false): Planner {
  return {
    id: info.metadata.id,
    name: info.metadata.name,
    filePath: info.dbPath,
    avatarId: info.metadata.avatarId,
    totalBalance: info.metadata.totalBalanceCents / 100,
    memberCount: info.metadata.memberCount,
    transactionCount: info.metadata.transactionCount,
    lastAccessedAt: info.metadata.updatedAt,
    createdAt: info.metadata.createdAt,
    isLoaded,
  }
}

export const usePlannerStore = create<PlannerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadByAvatar: async (avatarId: AvatarId) => {
        set({ loading: true, error: null })

        try {
          const result = await tauri.listPlanners(avatarId)

          if (result.success) {
            const planners: Planner[] = result.data.map(info =>
              plannerInfoToPlanner(info)
            )
            set({ planners, loading: false })
          } else {
            set({
              planners: [],
              loading: false,
              error: result.error.message,
            })
          }
        } catch (error) {
          set({
            planners: [],
            loading: false,
            error: error instanceof Error ? error.message : 'Failed to load planners',
          })
        }
      },

      create: async (name: string, avatarId: AvatarId, avatarName: string, avatarEmail?: string) => {
        set({ loading: true, error: null })

        try {
          const result = await tauri.createPlanner({
            name,
            avatar_id: avatarId,
            avatar_name: avatarName,
            avatar_email: avatarEmail,
          })

          if (result.success) {
            const planner = plannerInfoToPlanner(result.data, true)
            set(state => ({
              planners: [...state.planners, planner],
              selectedPlanner: planner,
              isFileLocked: true,
              loading: false,
            }))
            return planner
          } else {
            set({
              loading: false,
              error: result.error.message,
            })
            return null
          }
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
          const result = await tauri.loadPlannerDb(planner.filePath)

          if (result.success) {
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
                planners: newPlanners,
                selectedPlanner: updatedPlanner,
                isFileLocked: true,
                loading: false,
              }
            })
            return true
          } else {
            set({
              loading: false,
              error: result.error.message,
            })
            return false
          }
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
          const result = await tauri.deletePlanner(planner.name)

          if (result.success) {
            set(state => ({
              planners: state.planners.filter(p => p.id !== id),
              selectedPlanner: state.selectedPlanner?.id === id
                ? null
                : state.selectedPlanner,
            }))
            return true
          }
          return false
        } catch (error) {
          return false
        }
      },

      unload: async () => {
        set(state => ({
          ...state,
          selectedPlanner: null,
          isFileLocked: false,
        }))
      },

      loadSelected: async () => {
        const selected = get().selectedPlanner
        if (!selected) return

        try {
          const result = await tauri.loadPlannerDb(selected.filePath)
          if (result.success) {
            set(state => ({
              ...state,
              selectedPlanner: { ...selected, isLoaded: true },
              isFileLocked: true,
            }))
          }
        } catch (error) {
          console.error('Failed to load selected planner:', error)
        }
      },

      clearError: () => {
        set({ error: null })
      },

      reset: () => {
        set(initialState)
      },
    }),
    {
      name: 'continha-planners',
      partialize: (state) => ({
        selectedPlanner: state.selectedPlanner,
      }),
    }
  )
)

export const plannersCount = () => usePlannerStore.getState().planners.length

export const hasSelectedPlanner = () => usePlannerStore.getState().selectedPlanner !== null

export const isPlannerLoaded = () => usePlannerStore.getState().selectedPlanner?.isLoaded ?? false
