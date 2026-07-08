import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface QuadroMeta {
  id: string
  icon: string
  description: string
}

interface QuadroMetaState {
  metas: Record<string, QuadroMeta>
  setMeta: (id: string, meta: Omit<QuadroMeta, 'id'>) => void
  getMeta: (id: string) => QuadroMeta | undefined
}

export const useQuadroMetaStore = create<QuadroMetaState>()(
  persist(
    (set, get) => ({
      metas: {},
      setMeta: (id, meta) =>
        set((state) => ({
          metas: { ...state.metas, [id]: { id, ...meta } },
        })),
      getMeta: (id) => get().metas[id],
    }),
    { name: 'continha-quadro-metas' }
  )
)
