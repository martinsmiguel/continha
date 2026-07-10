'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Globe, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigationStore } from '@/stores/navigation-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { useQuadros, useQuadroActions } from '@/hooks/use-quadro'
import { QuadroCard, QuadroCardSkeleton } from './quadro-card'
import { CreateQuadroDialog } from './create-quadro-dialog'

export function SinglePlayer() {
  const [selectedQuadroId, setSelectedQuadroId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { selectedProfileId, navigate } = useNavigationStore()
  const selectedAvatar = useAvatarStore((s) => s.selectedAvatar)
  const { quadros, loading } = useQuadros()
  const { loadQuadros, openQuadro } = useQuadroActions()

  // Only show quadros owned by the current profile
  const ownedQuadros = useMemo(
    () => quadros.filter((q) => q.ownerId === selectedProfileId),
    [quadros, selectedProfileId]
  )

  useEffect(() => {
    if (selectedAvatar) {
      loadQuadros(selectedAvatar.id)
    }
  }, [selectedAvatar, loadQuadros])

  const handleQuadroCreated = useCallback(() => {
    if (selectedAvatar) loadQuadros(selectedAvatar.id)
  }, [selectedAvatar, loadQuadros])

  const handleQuadroDeleted = useCallback(() => {
    setSelectedQuadroId(null)
    if (selectedAvatar) loadQuadros(selectedAvatar.id)
  }, [selectedAvatar, loadQuadros])

  return (
    <div className="min-h-screen launcher-bg noise-overlay flex flex-col p-4 relative">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-8 relative z-10"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('main-menu')}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Globe className="w-6 h-6 text-[var(--palette-emerald-500)]" />
            Seus Quadros Financeiros
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Organize suas finanças em grupo
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Criar Quadro
        </Button>
      </motion.div>

      <div className="flex-1 flex items-start justify-center relative z-10">
        <div className="w-full max-w-4xl space-y-4">
          {loading ? (
            <>
              <QuadroCardSkeleton />
              <QuadroCardSkeleton />
              <QuadroCardSkeleton />
            </>
          ) : ownedQuadros.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
                <Globe className="w-12 h-12 text-[var(--palette-emerald-500)]" />
              </div>
              <h2 className="text-xl font-bold mb-2">Nenhum quadro criado</h2>
              <p className="text-muted-foreground mb-6">
                Crie seu primeiro quadro para começar a organizar suas finanças
              </p>
              <Button
                onClick={() => setDialogOpen(true)}
                className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)]"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Quadro
              </Button>
            </motion.div>
          ) : (
            <>
              {ownedQuadros.map((quadro) => (
                <QuadroCard
                  key={quadro.id}
                  quadro={quadro}
                  selected={selectedQuadroId === quadro.id}
                  onClick={() => setSelectedQuadroId(quadro.id)}
                  onDelete={handleQuadroDeleted}
                  onOpen={() => openQuadro(quadro.id)}
                />
              ))}
              {selectedQuadroId && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-4 pt-4"
                >
                  <Button
                    onClick={() => openQuadro(selectedQuadroId)}
                    className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)]"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Abrir Quadro
                  </Button>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>

      <CreateQuadroDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onQuadroCreated={handleQuadroCreated}
      />
    </div>
  )
}
