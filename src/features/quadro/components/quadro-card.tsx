'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Wallet,
  PiggyBank,
  Landmark,
  Building2,
  Home,
  Briefcase,
  TrendingUp,
  Shield,
  Trash2,
  Users,
  ArrowRightLeft,
  Upload,
  MoreHorizontal,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { SharePopover } from './share-popover'
import { toast } from 'sonner'
import { useQuadroActions } from '@/hooks/use-quadro'

const ICON_MAP: Record<string, React.ElementType> = {
  wallet: Wallet,
  'piggy-bank': PiggyBank,
  landmark: Landmark,
  building: Building2,
  home: Home,
  briefcase: Briefcase,
  'trending-up': TrendingUp,
  shield: Shield,
}

interface Quadro {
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
  _count?: { transactions: number }
}

interface QuadroCardProps {
  quadro: Quadro
  selected?: boolean
  onClick?: () => void
  onDelete?: () => void
  onOpen?: () => void
  showActions?: boolean
  compact?: boolean
}

export function QuadroCard({
  quadro,
  selected = false,
  onClick,
  onDelete,
  onOpen,
  showActions = true,
  compact = false,
}: QuadroCardProps) {
  const [deleting, setDeleting] = useState(false)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const { deleteQuadro } = useQuadroActions()

  const IconComponent = ICON_MAP[quadro.icon] || Wallet
  const memberCount = quadro.members?.length || 1
  const transactionCount = quadro._count?.transactions || 0

  const handleDelete = async () => {
    setDeleting(true)
    const ok = await deleteQuadro(quadro.id)
    if (ok) onDelete?.()
    setDeleting(false)
  }

  const handleImport = async (e: React.MouseEvent) => {
    e.stopPropagation()
    toast.info('Importação disponível em breve')
  }

  if (compact) {
    return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="compact"
    >
      <Card
        className={`cursor-pointer transition-all card-hover ${
          selected
            ? 'border-[var(--palette-emerald-500)] ring-2 ring-[var(--palette-emerald-500)]/30 shadow-[var(--palette-emerald-500)]/10'
            : 'hover:border-[var(--palette-emerald-500)]/50'
        }`}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-500)]">
              <IconComponent className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{quadro.name}</p>
              <p className="text-xs text-muted-foreground">{transactionCount} transações</p>
            </div>
            {onOpen && (
              <Button size="sm" className="shrink-0" onClick={(e) => { e.stopPropagation(); onOpen() }}>
                Entrar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`cursor-pointer transition-all card-hover ${
          selected
            ? 'border-[var(--palette-emerald-500)] ring-2 ring-[var(--palette-emerald-500)]/30 shadow-lg shadow-[var(--palette-emerald-500)]/10'
            : 'hover:border-[var(--palette-emerald-500)]/50'
        }`}
        onClick={onClick}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-500)] shrink-0">
                <IconComponent className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-base truncate">{quadro.name}</h3>
                {quadro.description && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{quadro.description}</p>
                )}
              </div>
            </div>
      {showActions && (
        <div className="flex items-center gap-1 shrink-0">
          <SharePopover
            plannerId={quadro.id}
          />
          <Popover open={moreMenuOpen} onOpenChange={setMoreMenuOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="Mais opções"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="bottom" align="end" sideOffset={4} className="w-44 p-1">
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 h-9 px-2"
                onClick={(e) => { setMoreMenuOpen(false); handleImport(e) }}
              >
                <Upload className="h-4 w-4" />
                Importar
              </Button>
              <Separator className="my-1" />
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 h-9 px-2 text-destructive hover:text-destructive"
                onClick={() => { setMoreMenuOpen(false); setShowDeleteDialog(true) }}
              >
                <Trash2 className="h-4 w-4" />
                Excluir quadro
              </Button>
            </PopoverContent>
          </Popover>
          <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir Quadro</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir <strong>{quadro.name}</strong>? Esta ação não pode ser desfeita. Todas as transações serão perdidas.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  {deleting ? 'Excluindo...' : 'Excluir'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
          </div>
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              <span>{memberCount}</span>
            </div>
  <div className="flex items-center gap-1.5" data-testid="transacoes-count">
    <ArrowRightLeft className="h-3.5 w-3.5" />
    <span>{transactionCount} transações</span>
  </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function QuadroCardSkeleton() {
  return (
    <Card data-testid="skeleton">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <div className="flex gap-4 mt-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
      </CardContent>
    </Card>
  )
}
