import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AvatarKeyStore {
  mapping: Record<string, string>
  setKey: (memberId: string, avatarKey: string) => void
  getKey: (memberId: string) => string | null
  removeKey: (memberId: string) => void
}

export const useAvatarKeyStore = create<AvatarKeyStore>()(
  persist(
    (set, get) => ({
      mapping: {},
      
      setKey: (memberId: string, avatarKey: string) =>
        set((state) => ({
          mapping: { ...state.mapping, [memberId]: avatarKey },
        })),
      
      getKey: (memberId: string) => {
        return get().mapping[memberId] || null
      },
      
      removeKey: (memberId: string) =>
        set((state) => {
          const next = { ...state.mapping }
          delete next[memberId]
          return { mapping: next }
        }),
    }),
    {
      name: 'continha-avatar-keys',
    }
  )
)
