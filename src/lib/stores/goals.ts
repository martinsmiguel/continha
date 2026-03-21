/**
 * Goals Store
 * 
 * Svelte store for managing goals state.
 * Connects to Tauri backend commands.
 */

import { writable, derived } from 'svelte/store';
import type { 
  Goal, 
  GoalId, 
  GoalContribution, 
  CreateGoalRequest, 
  UpdateGoalRequest,
  CreateContributionRequest 
} from '$lib/types';
import * as tauri from '$lib/services/tauri';

// =============================================================================
// STATE
// =============================================================================

interface GoalsState {
  goals: Goal[];
  contributions: Map<GoalId, GoalContribution[]>;
  loading: boolean;
  error: string | null;
}

const initialState: GoalsState = {
  goals: [],
  contributions: new Map(),
  loading: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

function createGoalsStore() {
  const { subscribe, set, update } = writable<GoalsState>(initialState);

  return {
    subscribe,

    // =============================================================================
    // ACTIONS - GOALS
    // =============================================================================

    async loadAll(): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listGoals();
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: result.data,
          loading: false,
        }));
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
      }
    },

    async loadByStatus(status: string): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listGoalsByStatus(status);
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: result.data,
          loading: false,
        }));
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
      }
    },

    async create(request: CreateGoalRequest): Promise<Goal | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.createGoal(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: [...state.goals, result.data],
          loading: false,
        }));
        return result.data;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return null;
      }
    },

    async update(request: UpdateGoalRequest): Promise<Goal | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.updateGoal(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: state.goals.map(g => 
            g.id === result.data.id ? result.data : g
          ),
          loading: false,
        }));
        return result.data;
      } else {
        update(state => ({
          ...state,
          loading: false,
          error: result.error.message,
        }));
        return null;
      }
    },

    async delete(id: GoalId): Promise<boolean> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.deleteGoal(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: state.goals.filter(g => g.id !== id),
          loading: false,
        }));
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

    async cancel(id: GoalId): Promise<Goal | null> {
      const result = await tauri.cancelGoal(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          goals: state.goals.map(g => 
            g.id === result.data.id ? result.data : g
          ),
        }));
        return result.data;
      }
      return null;
    },

    // =============================================================================
    // ACTIONS - CONTRIBUTIONS
    // =============================================================================

    async loadContributions(goalId: GoalId): Promise<void> {
      const result = await tauri.listContributions(goalId);
      
      if (result.success) {
        update(state => {
          const newContributions = new Map(state.contributions);
          newContributions.set(goalId, result.data);
          return { ...state, contributions: newContributions };
        });
      }
    },

    async addContribution(request: CreateContributionRequest): Promise<GoalContribution | null> {
      const result = await tauri.createContribution(request);
      
      if (result.success) {
        // Reload goal to get updated amount
        await this.loadAll();
        
        // Update contributions
        update(state => {
          const newContributions = new Map(state.contributions);
          const existing = newContributions.get(request.goalId) || [];
          newContributions.set(request.goalId, [result.data, ...existing]);
          return { ...state, contributions: newContributions };
        });
        
        return result.data;
      }
      return null;
    },

    // =============================================================================
    // UTILITIES
    // =============================================================================

    getGoalById(id: GoalId): Goal | undefined {
      let found: Goal | undefined;
      const unsubscribe = subscribe(state => {
        found = state.goals.find(g => g.id === id);
      });
      unsubscribe();
      return found;
    },

    clearError(): void {
      update(state => ({ ...state, error: null }));
    },

    reset(): void {
      set(initialState);
    },
  };
}

export const goalsStore = createGoalsStore();

// =============================================================================
// DERIVED STORES
// =============================================================================

export const activeGoals = derived(
  goalsStore,
  $store => $store.goals.filter(g => g.status === 'active')
);

export const completedGoals = derived(
  goalsStore,
  $store => $store.goals.filter(g => g.status === 'completed')
);

export const goalsByCategory = derived(
  goalsStore,
  $store => {
    const groups = new Map<string, Goal[]>();
    $store.goals.forEach(goal => {
      const existing = groups.get(goal.category) || [];
      groups.set(goal.category, [...existing, goal]);
    });
    return groups;
  }
);

export const totalGoalsTarget = derived(
  goalsStore,
  $store => $store.goals.reduce((sum, g) => sum + g.targetAmountCents, 0)
);

export const totalGoalsCurrent = derived(
  goalsStore,
  $store => $store.goals.reduce((sum, g) => sum + g.currentAmountCents, 0)
);

export const overallProgressPercentage = derived(
  [totalGoalsCurrent, totalGoalsTarget],
  ([$current, $target]) => {
    if ($target === 0) return 0;
    return ($current / $target) * 100;
  }
);
