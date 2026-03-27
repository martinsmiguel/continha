/**
 * Planner Store
 *
 * Manages planner/save file state.
 * Handles planner selection, loading, and switching.
 * Uses Tauri backend commands for file-based planner management.
 */

import { writable, derived, type Writable } from 'svelte/store';
import type { Planner, PlannerId, AvatarId, CreatePlannerRequest, UpdatePlannerRequest } from '$lib/types';
import * as tauri from '$lib/services/tauri';
import type { PlannerInfo } from '$lib/services/tauri';
import { registerPlannerStore } from './app';

// =============================================================================
// STATE
// =============================================================================

interface PlannerState {
  planners: Planner[];
  selectedPlanner: Planner | null;
  loading: boolean;
  error: string | null;
  isFileLocked: boolean;
}

const initialState: PlannerState = {
  planners: [],
  selectedPlanner: null,
  loading: false,
  error: null,
  isFileLocked: false,
};

// =============================================================================
// STORE
// =============================================================================

function createPlannerStore() {
  const { subscribe, set, update } = writable<PlannerState>(initialState);

  return {
    subscribe,

    // =========================================================================
    // ACTIONS
    // =========================================================================

    async loadByAvatar(avatarId: AvatarId): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));

      try {
        const result = await tauri.listPlanners(avatarId);

        if (result.success) {
          // Convert PlannerInfo to Planner type
          const planners: Planner[] = result.data.map((info: PlannerInfo) => ({
            id: info.metadata.id,
            name: info.metadata.name,
            filePath: info.dbPath,
            avatarId: info.metadata.avatarId,
            totalBalance: info.metadata.totalBalanceCents / 100,
            memberCount: Number(info.metadata.memberCount),
            transactionCount: Number(info.metadata.transactionCount),
            lastAccessedAt: info.metadata.updatedAt,
            createdAt: info.metadata.createdAt,
            isLoaded: false,
          }));

          update(state => ({
            ...state,
            planners,
            loading: false,
          }));
        } else {
          console.error('Failed to load planners:', result.error.message);
          update(state => ({
            ...state,
            planners: [],
            loading: false,
            error: result.error.message,
          }));
        }
      } catch (error) {
        console.error('Failed to load planners:', error);
        update(state => ({
          ...state,
          planners: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load planners',
        }));
      }
    },

    async create(name: string, avatarId: AvatarId, avatarName: string, avatarEmail?: string): Promise<Planner | null> {
      update(state => ({ ...state, loading: true, error: null }));

      const result = await tauri.createPlanner({
        name,
        avatarId,
        avatarName,
        avatarEmail,
      });

      if (result.success) {
        const info = result.data;
        const planner: Planner = {
          id: info.metadata.id,
          name: info.metadata.name,
          filePath: info.dbPath,
          avatarId: info.metadata.avatarId,
          totalBalance: info.metadata.totalBalanceCents / 100,
          memberCount: Number(info.metadata.memberCount),
          transactionCount: Number(info.metadata.transactionCount),
          lastAccessedAt: info.metadata.updatedAt,
          createdAt: info.metadata.createdAt,
          isLoaded: true,
        };

        update(state => ({
          ...state,
          planners: [...state.planners, planner],
          selectedPlanner: planner,
          isFileLocked: true,
          loading: false,
        }));

        // Persist selection
        localStorage.setItem('continha_selected_planner', planner.id);
        localStorage.setItem('continha_current_avatar', planner.avatarId);

        return planner;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return null;
      }
    },

    async select(planner: Planner): Promise<boolean> {
      update(state => ({ ...state, loading: true, error: null }));

      // Load the planner database in the backend
      const result = await tauri.loadPlannerDb(planner.filePath);

      if (result.success) {
        update(state => {
          const updatedPlanner = {
            ...planner,
            lastAccessedAt: new Date().toISOString(),
            isLoaded: true,
          };

          const newPlanners = state.planners.map(p =>
            p.id === planner.id ? updatedPlanner : p
          );

          return {
            ...state,
            planners: newPlanners,
            selectedPlanner: updatedPlanner,
            isFileLocked: true,
            loading: false,
          };
        });

        // Persist selection
        localStorage.setItem('continha_selected_planner', planner.id);
        localStorage.setItem('continha_current_avatar', planner.avatarId);

        return true;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return false;
      }
    },

    async delete(id: PlannerId): Promise<boolean> {
      const planner = get(this).planners.find(p => p.id === id);
      if (!planner) return false;

      const result = await tauri.deletePlanner(planner.name);

      if (result.success) {
        update(state => ({
          ...state,
          planners: state.planners.filter(p => p.id !== id),
          selectedPlanner: state.selectedPlanner?.id === id
            ? null
            : state.selectedPlanner,
        }));
        return true;
      }
      return false;
    },

    async unload(): Promise<void> {
      update(state => {
        localStorage.removeItem('continha_selected_planner');
        return {
          ...state,
          selectedPlanner: null,
          isFileLocked: false,
        };
      });
    },

    async loadSelected(): Promise<void> {
      const selectedId = localStorage.getItem('continha_selected_planner');
      if (!selectedId) return;

      // We need to load all planners first to find the selected one
      // This is called after loadByAvatar in the layout
      const currentState = get(this);
      const selected = currentState.planners.find(p => p.id === selectedId);

      if (selected) {
        // Try to load the database
        const result = await tauri.loadPlannerDb(selected.filePath);
        if (result.success) {
          update(state => ({
            ...state,
            selectedPlanner: { ...selected, isLoaded: true },
            isFileLocked: true,
          }));
        }
      }
    },

    clearError(): void {
      update(state => ({ ...state, error: null }));
    },

    reset(): void {
      localStorage.removeItem('continha_selected_planner');
      localStorage.removeItem('continha_current_avatar');
      set(initialState);
    },
  };
}

// =============================================================================
// DERIVED STORES
// =============================================================================

import { get } from 'svelte/store';

export const plannerStore = createPlannerStore();

// Register with app state store to avoid circular dependencies
registerPlannerStore(plannerStore as unknown as Writable<{ planners: unknown[]; selectedPlanner: unknown | null; loading: boolean }>);

export const plannersCount = derived(
  plannerStore,
  $store => $store.planners.length
);

export const hasSelectedPlanner = derived(
  plannerStore,
  $store => $store.selectedPlanner !== null
);

export const isPlannerLoaded = derived(
  plannerStore,
  $store => $store.selectedPlanner?.isLoaded ?? false
);
