'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Users, LogIn, Search, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useNavigationStore } from '@/stores/navigation-store'
import { useQuadros, useQuadroActions } from '@/hooks/use-quadro'
import { toast } from 'sonner'
import { QuadroCard, QuadroCardSkeleton } from './quadro-card'



export function MultiPlayer() {
  const [codeDialogOpen, setCodeDialogOpen] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [joining, setJoining] = useState(false)

  const { selectedProfileId, navigate } = useNavigationStore()
  const { quadros, loading } = useQuadros()
  const { openQuadro, refreshQuadros } = useQuadroActions()
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await refreshQuadros()
    setRefreshing(false)
  }, [refreshQuadros])

  const memberQuadros = quadros.filter((q) => q.ownerId !== selectedProfileId)

  const handleJoinWithCode = async () => {
    if (!joinCode.trim() || !selectedProfileId) return

    setJoining(true)

    // Find planner in the already-loaded list by matching share code
    const code = joinCode.trim().toUpperCase()
    const quadro = quadros.find(
      (q) => q.shareCode === code
    )

    if (!quadro) {
      toast.error('Código inválido: quadro não encontrado')
      setJoining(false)
      setCodeDialogOpen(false)
      setJoinCode('')
      return
    }

    // Open the quadro directly (user must have been invited)
    await openQuadro(quadro.id)
    setJoining(false)
    setCodeDialogOpen(false)
    setJoinCode('')
  }

  return (
    <div className="min-h-screen launcher-bg noise-overlay flex flex-col p-4 relative">
      {/* Header */}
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
            <Users className="w-6 h-6 text-[var(--palette-emerald-500)]" />
            Quadros Compartilhados
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Quadros que você participa mas não criou
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="ghost"
          size="icon"
          disabled={refreshing}
          className="text-muted-foreground hover:text-foreground"
          title="Atualizar lista"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        </Button>
        <Button
          onClick={() => setCodeDialogOpen(true)}
          variant="outline"
          className="border-[var(--palette-emerald-500)] text-[var(--palette-emerald-500)] hover:bg-[var(--palette-emerald-500)]/10"
        >
          <LogIn className="w-4 h-4 mr-2" />
          Entrar com Código
        </Button>
      </motion.div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center relative z-10">
        <div className="w-full max-w-4xl space-y-4">
          {loading ? (
            <>
              <QuadroCardSkeleton />
              <QuadroCardSkeleton />
            </>
          ) : quadros.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
                <Search className="w-12 h-12 text-[var(--palette-emerald-500)]" />
              </div>
              <h2 className="text-xl font-bold mb-2">Nenhum quadro compartilhado</h2>
              <p className="text-muted-foreground mb-6">
                Você ainda não participa de nenhum quadro
              </p>
              <Button
                onClick={() => setCodeDialogOpen(true)}
                variant="outline"
                className="border-[var(--palette-emerald-500)] text-[var(--palette-emerald-500)] hover:bg-[var(--palette-emerald-500)]/10"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Entrar com Código
              </Button>
            </motion.div>
          ) : (
            <>
              {memberQuadros.map((quadro) => (
                <QuadroCard
                  key={quadro.id}
                  quadro={quadro}
                  onClick={() => openQuadro(quadro.id)}
                  showActions={false}
                  compact
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* Join Code Dialog */}
      <Dialog open={codeDialogOpen} onOpenChange={setCodeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--palette-emerald-500)]/10">
                <LogIn className="w-4 h-4 text-[var(--palette-emerald-500)]" />
              </div>
              Entrar em Quadro
            </DialogTitle>
            <DialogDescription>
              Digite o código de convite para entrar em um quadro compartilhado.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="join-code">Código de Convite</Label>
            <Input
              id="join-code"
              placeholder="Ex: ABCD1234"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              maxLength={8}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCodeDialogOpen(false)}
              disabled={joining}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={joining || !joinCode.trim()}
              onClick={handleJoinWithCode}
              className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)] text-white"
            >
              {joining ? 'Entrando...' : 'Entrar no Quadro'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
