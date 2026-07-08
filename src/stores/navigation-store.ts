import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AppView =
| 'profile-select'
| 'launcher-home'
| 'main-menu'
| 'single-player'
| 'multi-player'
| 'financial-dashboard'
| 'settings'

export type DashboardTab = 'overview' | 'transactions' | 'reports' | 'settings'

interface NavigationState {
  currentView: AppView
  previousView: AppView | null
  selectedProfileId: string | null
  selectedQuadroId: string | null
  dashboardTab: DashboardTab
  isLoading: boolean

  navigate: (view: AppView) => void
  goBack: () => void
  selectProfile: (id: string) => void
  selectQuadro: (id: string) => void
  setDashboardTab: (tab: DashboardTab) => void
  setLoading: (loading: boolean) => void
  reset: () => void
}

const initialState = {
  currentView: 'launcher-home' as AppView,
  previousView: null as AppView | null,
  selectedProfileId: null as string | null,
  selectedQuadroId: null as string | null,
  dashboardTab: 'overview' as DashboardTab,
  isLoading: false,
}

export const useNavigationStore = create<NavigationState>()(
  persist(
    (set) => ({
      ...initialState,

      navigate: (view) =>
        set((state) => ({
          currentView: view,
          previousView: state.currentView,
        })),

      goBack: () =>
        set((state) => ({
          currentView: state.previousView || 'main-menu',
          previousView: null,
        })),

      selectProfile: (id) =>
        set({ selectedProfileId: id }),

      selectQuadro: (id) =>
        set({ selectedQuadroId: id }),

      setDashboardTab: (tab) =>
        set({ dashboardTab: tab }),

      setLoading: (loading) =>
        set({ isLoading: loading }),

      reset: () => set(initialState),
    }),
    {
      name: 'continha-navigation',
      partialize: (state) => ({
        selectedProfileId: state.selectedProfileId,
        selectedQuadroId: state.selectedQuadroId,
      }),
    }
  )
)
