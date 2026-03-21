/**
 * Members Store
 * 
 * Svelte store for managing member state.
 * Connects to Tauri backend commands.
 */

import { writable, derived } from 'svelte/store';
import type { Member, CreateMemberRequest, UpdateMemberRequest } from '$lib/types';
import * as tauri from '$lib/services/tauri';

// =============================================================================
// STATE
// =============================================================================

interface MembersState {
  members: Member[];
  loading: boolean;
  error: string | null;
}

const initialState: MembersState = {
  members: [],
  loading: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

function createMembersStore() {
  const { subscribe, set, update } = writable<MembersState>(initialState);

  return {
    subscribe,

    // =============================================================================
    // ACTIONS
    // =============================================================================

    async loadAll(): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listMembers();
      
      if (result.success) {
        update(state => ({
          ...state,
          members: result.data,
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

    async loadActive(): Promise<void> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.listActiveMembers();
      
      if (result.success) {
        update(state => ({
          ...state,
          members: result.data,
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

    async create(request: CreateMemberRequest): Promise<Member | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.createMember(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          members: [...state.members, result.data],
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

    async update(request: UpdateMemberRequest): Promise<Member | null> {
      update(state => ({ ...state, loading: true, error: null }));
      
      const result = await tauri.updateMember(request);
      
      if (result.success) {
        update(state => ({
          ...state,
          members: state.members.map(m => 
            m.id === result.data.id ? result.data : m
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

    async deactivate(id: number): Promise<Member | null> {
      const result = await tauri.deactivateMember(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          members: state.members.map(m => 
            m.id === result.data.id ? result.data : m
          ),
        }));
        return result.data;
      }
      return null;
    },

    async delete(id: number): Promise<boolean> {
      const result = await tauri.deleteMember(id);
      
      if (result.success) {
        update(state => ({
          ...state,
          members: state.members.filter(m => m.id !== id),
        }));
        return true;
      }
      return false;
    },

    getMemberById(id: number): Member | undefined {
      let found: Member | undefined;
      const unsubscribe = subscribe(state => {
        found = state.members.find(m => m.id === id);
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

export const membersStore = createMembersStore();

// =============================================================================
// DERIVED STORES
// =============================================================================

export const activeMembers = derived(
  membersStore,
  $store => $store.members.filter(m => m.isActive)
);

export const membersCount = derived(
  membersStore,
  $store => $store.members.length
);

export const activeMembersCount = derived(
  activeMembers,
  $members => $members.length
);

// Map for quick lookup
export const membersById = derived(
  membersStore,
  $store => {
    const map = new Map<number, Member>();
    $store.members.forEach(member => {
      map.set(member.id, member);
    });
    return map;
  }
);
