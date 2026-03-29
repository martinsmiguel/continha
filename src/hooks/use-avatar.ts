/**
 * useAvatar Hook
 *
 * Custom hook for avatar store with convenient selectors.
 */

import { useAvatarStore } from '../stores/avatar-store'

export function useAvatar() {
  const avatars = useAvatarStore(state => state.avatars)
  const selectedAvatar = useAvatarStore(state => state.selectedAvatar)
  const loading = useAvatarStore(state => state.loading)
  const error = useAvatarStore(state => state.error)
  const loadAll = useAvatarStore(state => state.loadAll)
  const create = useAvatarStore(state => state.create)
  const update = useAvatarStore(state => state.update)
  const archive = useAvatarStore(state => state.archive)
  const restore = useAvatarStore(state => state.restore)
  const hardDelete = useAvatarStore(state => state.hardDelete)
  const select = useAvatarStore(state => state.select)
  const loadSelected = useAvatarStore(state => state.loadSelected)
  const clearError = useAvatarStore(state => state.clearError)
  const reset = useAvatarStore(state => state.reset)

  return {
    avatars,
    selectedAvatar,
    loading,
    error,
    loadAll,
    create,
    update,
    archive,
    restore,
    hardDelete,
    select,
    loadSelected,
    clearError,
    reset,
  }
}

export function useSelectedAvatar() {
  return useAvatarStore(state => state.selectedAvatar)
}

export function useActiveAvatars() {
  return useAvatarStore(state => state.avatars.filter(a => !a.isArchived))
}

export function useArchivedAvatars() {
  return useAvatarStore(state => state.avatars.filter(a => a.isArchived))
}
