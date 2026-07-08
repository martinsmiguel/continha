import { useMemo, useCallback } from 'react'
import { usePlannerStore } from '../stores/planner-store'
import { useQuadroMetaStore } from '../stores/quadro-meta-store'
import { useAvatarStore } from '../stores/avatar-store'
import { useAvatarKeyStore } from '../stores/avatar-key-store'
import { useNavigationStore } from '../stores/navigation-store'
import { toast } from 'sonner'
import type { Planner } from '../lib/types'

export interface Quadro {
  id: string
  name: string
  description: string | null
  icon: string
  shareCode: string
  ownerId: string
  createdAt: string
  updatedAt: string
  owner: { id: string; name: string; avatar: string }
  members: { id: string; profileId: string; role: string; profile: { id: string; name: string; avatar: string } }[]
  _count: { transactions: number }
}

function plannerToQuadro(planner: Planner): Quadro {
  return {
    id: planner.id,
    name: planner.name,
    description: null,
    icon: 'wallet',
    shareCode: planner.id.slice(0, 8).toUpperCase(),
    ownerId: planner.avatarId,
    createdAt: planner.createdAt,
    updatedAt: planner.lastAccessedAt,
    owner: { id: planner.avatarId, name: 'Owner', avatar: 'miner' },
    members: [],
    _count: { transactions: planner.transactionCount },
  }
}

export function useQuadros(): { quadros: Quadro[]; loading: boolean; error: string | null } {
  const planners = usePlannerStore((s) => s.planners)
  const loading = usePlannerStore((s) => s.loading)
  const error = usePlannerStore((s) => s.error)
  const getMeta = useQuadroMetaStore((s) => s.getMeta)
  const avatars = useAvatarStore((s) => s.avatars)
  const getKey = useAvatarKeyStore((s) => s.getKey)

  const quadros: Quadro[] = useMemo(() => {
    return planners.map((planner) => {
      const quadro = plannerToQuadro(planner)
      const meta = getMeta(planner.id)
      if (meta) {
        quadro.icon = meta.icon
        quadro.description = meta.description
      }
      const avatar = avatars.find((a) => a.id === planner.avatarId)
      if (avatar) {
        quadro.owner = {
          id: avatar.id,
          name: avatar.name,
          avatar: getKey(avatar.id) || 'miner',
        }
      }
      return quadro
    })
  }, [planners, getMeta, avatars, getKey])

  return { quadros, loading, error: error || null }
}

export function useQuadroById(id: string | null): Quadro | null {
  const { quadros } = useQuadros()
  return useMemo(() => quadros.find((q) => q.id === id) || null, [quadros, id])
}

export function useSelectedQuadro(): Quadro | null {
  const selectedQuadroId = useNavigationStore((s) => s.selectedQuadroId)
  return useQuadroById(selectedQuadroId)
}

export function useQuadroActions() {
  const createPlanner = usePlannerStore((s) => s.create)
  const deletePlanner = usePlannerStore((s) => s.delete)
  const loadByAvatar = usePlannerStore((s) => s.loadByAvatar)
  const selectPlanner = usePlannerStore((s) => s.select)
  const planners = usePlannerStore((s) => s.planners)
  const setMeta = useQuadroMetaStore((s) => s.setMeta)
  const selectedAvatar = useAvatarStore((s) => s.selectedAvatar)
  const { selectQuadro, navigate } = useNavigationStore()

  return {
    loadQuadros: useCallback(async (avatarId: string) => {
      await loadByAvatar(avatarId)
    }, [loadByAvatar]),

    createQuadro: useCallback(async (name: string, icon: string, description: string) => {
      if (!selectedAvatar) {
        toast.error('Selecione um perfil primeiro')
        return null
      }
      const planner = await createPlanner(name, selectedAvatar.id, selectedAvatar.name)
      if (planner) {
        setMeta(planner.id, { icon, description })
        toast.success('Quadro criado com sucesso!')
        return plannerToQuadro(planner)
      }
      return null
    }, [createPlanner, setMeta, selectedAvatar]),

    deleteQuadro: useCallback(async (id: string) => {
      const ok = await deletePlanner(id)
      if (ok) {
        toast.success('Quadro excluído com sucesso')
        return true
      }
      return false
    }, [deletePlanner]),

    selectQuadro: useCallback((id: string) => {
      selectQuadro(id)
    }, [selectQuadro]),

    openQuadro: useCallback(async (id: string) => {
      selectQuadro(id)
      const planner = planners.find((p) => p.id === id)
      if (planner) {
        await selectPlanner(planner)
      }
      navigate('financial-dashboard')
    }, [selectQuadro, selectPlanner, planners, navigate]),

    refreshQuadros: useCallback(async () => {
      if (selectedAvatar) {
        await loadByAvatar(selectedAvatar.id)
      }
    }, [selectedAvatar, loadByAvatar]),
  }
}
