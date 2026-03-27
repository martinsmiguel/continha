/**
 * Avatar Store
 *
 * Manages user avatar/profile state.
 * Handles avatar creation, selection, and switching.
 */

import { writable, derived, type Writable } from 'svelte/store';
import type { Avatar, AvatarId, CreateAvatarRequest, UpdateAvatarRequest } from '$lib/types';
import { registerAvatarStore } from './app';

// =============================================================================
// STATE
// =============================================================================

interface AvatarState {
  avatars: Avatar[];
  selectedAvatar: Avatar | null;
  loading: boolean;
  error: string | null;
}

const initialState: AvatarState = {
  avatars: [],
  selectedAvatar: null,
  loading: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

function createAvatarStore() {
  const { subscribe, set, update } = writable<AvatarState>(initialState);

  return {
    subscribe,

    // =============================================================================
    // ACTIONS
    // =============================================================================

  async loadAll(): Promise<void> {
    update(state => ({ ...state, loading: true, error: null }));

    try {
      // Load from local storage
      const stored = localStorage.getItem('continha_avatars');
      const avatars = stored ? JSON.parse(stored) : [];

      update(state => ({
        ...state,
        avatars,
        loading: false,
      }));
    } catch (error) {
      console.error('Failed to load avatars:', error);
      update(state => ({
        ...state,
        avatars: [],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load avatars',
      }));
    }
  },

    async create(request: CreateAvatarRequest): Promise<Avatar | null> {
      update(state => ({ ...state, loading: true, error: null }));

      try {
      const avatar: Avatar = {
        id: crypto.randomUUID(),
        name: request.name,
        email: request.email || null,
        color: request.color || generateAvatarColor(request.name),
        initials: getInitials(request.name),
        imageUrl: request.imageUrl || null,
        isArchived: false,
        createdAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString(),
        archivedAt: null,
      };

        update(state => {
          const newAvatars = [...state.avatars, avatar];
          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));
          
          return {
            ...state,
            avatars: newAvatars,
            loading: false,
          };
        });

        return avatar;
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to create avatar',
        }));
        return null;
      }
    },

    async update(request: UpdateAvatarRequest): Promise<Avatar | null> {
      update(state => ({ ...state, loading: true, error: null }));

      try {
        update(state => {
          const avatarIndex = state.avatars.findIndex(a => a.id === request.id);
          if (avatarIndex === -1) {
            return { ...state, loading: false, error: 'Avatar not found' };
          }

          const updatedAvatar = {
            ...state.avatars[avatarIndex],
            ...(request.name !== undefined && { name: request.name }),
            ...(request.email !== undefined && { email: request.email }),
            ...(request.color !== undefined && { color: request.color }),
            ...(request.imageUrl !== undefined && { imageUrl: request.imageUrl }),
            ...(request.name !== undefined && { initials: getInitials(request.name) }),
          };

          const newAvatars = [...state.avatars];
          newAvatars[avatarIndex] = updatedAvatar;

          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));

          return {
            ...state,
            avatars: newAvatars,
            selectedAvatar: state.selectedAvatar?.id === request.id 
              ? updatedAvatar 
              : state.selectedAvatar,
            loading: false,
          };
        });

        return null;
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to update avatar',
        }));
        return null;
      }
    },

    async archive(id: AvatarId): Promise<Avatar | null> {
      update(state => ({ ...state, loading: true, error: null }));

      try {
        let archivedAvatar: Avatar | null = null;
        
        update(state => {
          const avatarIndex = state.avatars.findIndex(a => a.id === id);
          if (avatarIndex === -1) {
            return { ...state, loading: false, error: 'Avatar not found' };
          }

          archivedAvatar = {
            ...state.avatars[avatarIndex],
            isArchived: true,
            archivedAt: new Date().toISOString(),
          };

          const newAvatars = [...state.avatars];
          newAvatars[avatarIndex] = archivedAvatar;

          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));

          return {
            ...state,
            avatars: newAvatars,
            selectedAvatar: state.selectedAvatar?.id === id
              ? null
              : state.selectedAvatar,
            loading: false,
          };
        });

        return archivedAvatar;
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to archive avatar',
        }));
        return null;
      }
    },

    async restore(id: AvatarId): Promise<Avatar | null> {
      update(state => ({ ...state, loading: true, error: null }));

      try {
        let restoredAvatar: Avatar | null = null;
        
        update(state => {
          const avatarIndex = state.avatars.findIndex(a => a.id === id);
          if (avatarIndex === -1) {
            return { ...state, loading: false, error: 'Avatar not found' };
          }

          restoredAvatar = {
            ...state.avatars[avatarIndex],
            isArchived: false,
            archivedAt: null,
          };

          const newAvatars = [...state.avatars];
          newAvatars[avatarIndex] = restoredAvatar;

          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));

          return {
            ...state,
            avatars: newAvatars,
            loading: false,
          };
        });

        return restoredAvatar;
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to restore avatar',
        }));
        return null;
      }
    },

    async hardDelete(id: AvatarId): Promise<boolean> {
      try {
        update(state => {
          const newAvatars = state.avatars.filter(a => a.id !== id);
          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));

          return {
            ...state,
            avatars: newAvatars,
            selectedAvatar: state.selectedAvatar?.id === id
              ? null
              : state.selectedAvatar,
          };
        });

        return true;
      } catch (error) {
        return false;
      }
    },

    select(avatar: Avatar | null): void {
      update(state => {
        if (avatar) {
          const updatedAvatar = {
            ...avatar,
            lastAccessedAt: new Date().toISOString(),
          };

          const newAvatars = state.avatars.map(a =>
            a.id === avatar.id ? updatedAvatar : a
          );

          localStorage.setItem('continha_avatars', JSON.stringify(newAvatars));
          localStorage.setItem('continha_selected_avatar', avatar.id);

          return {
            ...state,
            avatars: newAvatars,
            selectedAvatar: updatedAvatar,
          };
        }

        localStorage.removeItem('continha_selected_avatar');
        return { ...state, selectedAvatar: null };
      });
    },

    async loadSelected(): Promise<void> {
      try {
        const selectedId = localStorage.getItem('continha_selected_avatar');
        if (selectedId) {
          const stored = localStorage.getItem('continha_avatars');
          const avatars = stored ? JSON.parse(stored) : [];
          const selected = avatars.find((a: Avatar) => a.id === selectedId);
          
          if (selected) {
            update(state => ({ ...state, selectedAvatar: selected }));
          }
        }
      } catch (error) {
        console.error('Failed to load selected avatar:', error);
      }
    },

    clearError(): void {
      update(state => ({ ...state, error: null }));
    },

    reset(): void {
      localStorage.removeItem('continha_avatars');
      localStorage.removeItem('continha_selected_avatar');
      set(initialState);
    },
  };
}

// =============================================================================
// DERIVED STORES
// =============================================================================

export const avatarStore = createAvatarStore();

// Register with app state store to avoid circular dependencies
registerAvatarStore(avatarStore as unknown as Writable<{ avatars: unknown[]; selectedAvatar: unknown | null; loading: boolean }>);

export const avatarsCount = derived(
  avatarStore,
  $store => $store.avatars.length
);

export const activeAvatars = derived(
  avatarStore,
  $store => $store.avatars.filter(a => !a.isArchived)
);

export const archivedAvatars = derived(
  avatarStore,
  $store => $store.avatars.filter(a => a.isArchived)
);

export const hasSelectedAvatar = derived(
  avatarStore,
  $store => $store.selectedAvatar !== null
);

// =============================================================================
// UTILS
// =============================================================================

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function generateAvatarColor(name: string): string {
  const colors = [
    '#7C3AED', // violet
    '#14B8A6', // teal
    '#F87171', // coral
    '#60A5FA', // blue
    '#FBBF24', // yellow
    '#A78BFA', // purple
    '#34D399', // green
    '#F472B6', // pink
  ];
  
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[index % colors.length];
}
