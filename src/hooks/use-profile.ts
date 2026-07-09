import { useMemo } from 'react'
import { useAvatarStore } from '../stores/avatar-store'
import { useAvatarKeyStore } from '../stores/avatar-key-store'

export interface Profile {
  id: string
  name: string
  avatar: string
}

/**
 * Hook que converte Avatar do Vite → Profile do Next.js.
 * Usado para integração entre a store de Membros (Tauri) e os componentes de UI (Next.js).
 */
export function useProfiles(): { profiles: Profile[]; loading: boolean; error: string | null } {
  const avatars = useAvatarStore((s) => s.avatars)
  const loading = useAvatarStore((s) => s.loading)
  const error = useAvatarStore((s) => s.error)
  const getKey = useAvatarKeyStore((s) => s.getKey)

  const profiles: Profile[] = useMemo(() => {
    return avatars.map((avatar) => {
      const avatarKey = getKey(avatar.id) || 'miner'
      return {
        id: avatar.id,
        name: avatar.name,
        avatar: avatarKey,
      }
    })
  }, [avatars, getKey])

  return { profiles, loading, error: error || null }
}

export function useProfileById(id: string | null): Profile | null {
  const { profiles } = useProfiles()
  return useMemo(() => profiles.find((p) => p.id === id) || null, [profiles, id])
}

export function useSelectedProfile(): Profile | null {
  const selectedAvatar = useAvatarStore((s) => s.selectedAvatar)
  const getKey = useAvatarKeyStore((s) => s.getKey)

  return useMemo(() => {
    if (!selectedAvatar) return null
    const avatarKey = getKey(selectedAvatar.id) || 'miner'
    return {
      id: selectedAvatar.id,
      name: selectedAvatar.name,
      avatar: avatarKey,
    }
  }, [selectedAvatar, getKey])
}

export function useProfileActions() {
  const create = useAvatarStore((s) => s.create)
  const select = useAvatarStore((s) => s.select)
  const setKey = useAvatarKeyStore((s) => s.setKey)

  return {
    createProfile: async (name: string, avatarKey: string) => {
      const newAvatar = await create({ name })
      if (newAvatar) {
        setKey(newAvatar.id, avatarKey)
        return newAvatar
      }
      return null
    },
    selectProfile: (profile: Profile) => {
      select({
        id: profile.id,
        name: profile.name,
        email: null,
        color: 'var(--avatar-1)',
        initials: profile.name.slice(0, 2).toUpperCase(),
        imageUrl: null,
        isArchived: false,
        createdAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString(),
        archivedAt: null,
      })
    },
  }
}
