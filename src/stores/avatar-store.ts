import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Avatar, AvatarId, CreateAvatarRequest, UpdateAvatarRequest } from '../lib/types'
import type { Member } from '../lib/types'
import * as tauri from '../services/tauri'

interface AvatarState {
  avatars: Avatar[]
  selectedAvatar: Avatar | null
  loading: boolean
  error: string | null
}

interface AvatarActions {
  loadAll: () => Promise<void>
  create: (request: CreateAvatarRequest) => Promise<Avatar | null>
  update: (request: UpdateAvatarRequest) => Promise<Avatar | null>
  archive: (id: AvatarId) => Promise<Avatar | null>
  restore: (id: AvatarId) => Promise<Avatar | null>
  hardDelete: (id: AvatarId) => Promise<boolean>
  select: (avatar: Avatar | null) => void
  loadSelected: () => Promise<void>
  clearError: () => void
  reset: () => void
}

type AvatarStore = AvatarState & AvatarActions

const initialState: AvatarState = {
  avatars: [],
  selectedAvatar: null,
  loading: false,
  error: null,
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function generateAvatarColor(name: string): string {
  const colors = [
    'var(--avatar-1)',
    'var(--avatar-2)',
    'var(--avatar-3)',
    'var(--avatar-4)',
    'var(--avatar-5)',
    'var(--avatar-6)',
    'var(--avatar-7)',
    'var(--avatar-8)',
  ]
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[index % colors.length]
}

function memberToAvatar(member: Member): Avatar {
  return {
    id: String(member.id),
    name: member.name,
    email: member.email,
    color: generateAvatarColor(member.name),
    initials: getInitials(member.name),
    imageUrl: null,
    isArchived: !member.isActive,
    createdAt: member.createdAt,
    lastAccessedAt: new Date().toISOString(),
    archivedAt: null,
  }
}

export const useAvatarStore = create<AvatarStore>()(
  persist(
    (set) => ({
      ...initialState,

      loadAll: async () => {
        set({ loading: true, error: null })

        try {
          const result = await tauri.listActiveMembers()

          if (result.success) {
            const avatars: Avatar[] = result.data.map(memberToAvatar)
            set({ avatars, loading: false })
          } else {
            set({
              avatars: [],
              loading: false,
              error: result.error.message,
            })
          }
        } catch (error) {
          set({
            avatars: [],
            loading: false,
            error: error instanceof Error ? error.message : 'Failed to load avatars',
          })
        }
      },

      create: async (request: CreateAvatarRequest) => {
        set({ loading: true, error: null })

        try {
          const result = await tauri.createMember({
            name: request.name,
            email: request.email,
          })

          if (result.success) {
            const avatar = memberToAvatar(result.data)
            set(state => ({
              avatars: [...state.avatars, avatar],
              loading: false,
            }))
            return avatar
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
            error: error instanceof Error ? error.message : 'Failed to create avatar',
          })
          return null
        }
      },

      update: async (request: UpdateAvatarRequest) => {
        set({ loading: true, error: null })

        try {
          const memberId = Number(request.id)
          const result = await tauri.updateMember({
            id: memberId,
            name: request.name,
            email: request.email ?? null,
          })

          if (result.success) {
            const updatedAvatar = memberToAvatar(result.data)
            set(state => {
              const newAvatars = state.avatars.map(a =>
                a.id === request.id ? { ...updatedAvatar, lastAccessedAt: a.lastAccessedAt } : a
              )
              return {
                avatars: newAvatars,
                selectedAvatar: state.selectedAvatar?.id === request.id
                  ? { ...updatedAvatar, lastAccessedAt: new Date().toISOString() }
                  : state.selectedAvatar,
                loading: false,
              }
            })
            return updatedAvatar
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
            error: error instanceof Error ? error.message : 'Failed to update avatar',
          })
          return null
        }
      },

      archive: async (id: AvatarId) => {
        set({ loading: true, error: null })

        try {
          const memberId = Number(id)
          const result = await tauri.deactivateMember(memberId)

          if (result.success) {
            const archivedAvatar = memberToAvatar(result.data)
            set(state => ({
              avatars: state.avatars.filter(a => a.id !== id),
              selectedAvatar: state.selectedAvatar?.id === id ? null : state.selectedAvatar,
              loading: false,
            }))
            return archivedAvatar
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
            error: error instanceof Error ? error.message : 'Failed to archive avatar',
          })
          return null
        }
      },

      restore: async (_id: AvatarId) => {
        set({ loading: true, error: null })
        set({
          loading: false,
          error: 'Restore not yet supported via backend',
        })
        return null
      },

      hardDelete: async (id: AvatarId) => {
        try {
          const memberId = Number(id)
          const result = await tauri.deleteMember(memberId)

          if (result.success) {
            set(state => ({
              avatars: state.avatars.filter(a => a.id !== id),
              selectedAvatar: state.selectedAvatar?.id === id ? null : state.selectedAvatar,
            }))
            return true
          }
          return false
        } catch (error) {
          return false
        }
      },

      select: (avatar: Avatar | null) => {
        set(state => {
          if (avatar) {
            const updatedAvatar = {
              ...avatar,
              lastAccessedAt: new Date().toISOString(),
            }
            const newAvatars = state.avatars.map(a =>
              a.id === avatar.id ? updatedAvatar : a
            )
            return {
              avatars: newAvatars,
              selectedAvatar: updatedAvatar,
            }
          }
          return { selectedAvatar: null }
        })
      },

      loadSelected: async () => {
        const persisted = useAvatarStore.getState().selectedAvatar
        if (persisted) {
          set({ selectedAvatar: persisted })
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
      name: 'continha-avatars',
      partialize: (state) => ({
        selectedAvatar: state.selectedAvatar,
      }),
    }
  )
)

export const avatarsCount = () => useAvatarStore.getState().avatars.length

export const activeAvatars = () => useAvatarStore.getState().avatars.filter(a => !a.isArchived)

export const archivedAvatars = () => useAvatarStore.getState().avatars.filter(a => a.isArchived)

export const hasSelectedAvatar = () => useAvatarStore.getState().selectedAvatar !== null
