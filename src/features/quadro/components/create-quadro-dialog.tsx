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
  Plus,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useQuadroActions } from '@/hooks/use-quadro'

const QUADRO_ICONS = [
  { key: 'wallet', icon: Wallet, label: 'Carteira' },
  { key: 'piggy-bank', icon: PiggyBank, label: 'Cofre' },
  { key: 'landmark', icon: Landmark, label: 'Banco' },
  { key: 'building', icon: Building2, label: 'Empresa' },
  { key: 'home', icon: Home, label: 'Casa' },
  { key: 'briefcase', icon: Briefcase, label: 'Negócios' },
  { key: 'trending-up', icon: TrendingUp, label: 'Investimento' },
  { key: 'shield', icon: Shield, label: 'Proteção' },
]

interface CreateQuadroDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onQuadroCreated?: (quadro: unknown) => void
}

export function CreateQuadroDialog({
  open,
  onOpenChange,
  onQuadroCreated,
}: CreateQuadroDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('wallet')
  const [submitting, setSubmitting] = useState(false)
  const { createQuadro } = useQuadroActions()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error('Nome é obrigatório')
      return
    }

    setSubmitting(true)
    const quadro = await createQuadro(name.trim(), selectedIcon, description.trim())
    if (quadro) {
      setName('')
      setDescription('')
      setSelectedIcon('wallet')
      onOpenChange(false)
      onQuadroCreated?.(quadro)
    }
    setSubmitting(false)
  }

  const handleClose = (isOpen: boolean) => {
    if (!submitting) {
      onOpenChange(isOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--palette-emerald-500)]/10">
              <Plus className="w-4 h-4 text-[var(--palette-emerald-500)]" />
            </div>
            Criar Novo Quadro
          </DialogTitle>
          <DialogDescription>
            Crie um quadro financeiro para organizar suas finanças em grupo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="quadro-name">Nome do Quadro</Label>
          <Input
            id="quadro-name"
            placeholder="Ex: Finanças Pessoais"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            data-testid="nome-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quadro-desc">Descrição (opcional)</Label>
          <Textarea
            id="quadro-desc"
            placeholder="Descreva o objetivo deste quadro..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={150}
            rows={2}
            data-testid="descricao-input"
          />
        </div>

          <div className="space-y-2">
            <Label>Ícone</Label>
            <div className="grid grid-cols-4 gap-2">
              {QUADRO_ICONS.map(({ key, icon: Icon, label }) => (
            <motion.button
              key={key}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedIcon(key)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all ${
                selectedIcon === key
                  ? 'border-[var(--palette-emerald-500)] bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-500)]'
                  : 'border-border hover:border-[var(--palette-emerald-500)]/50 hover:bg-muted'
              }`}
              data-testid={`icone-${key}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </motion.button>
              ))}
            </div>
          </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={submitting}
            data-testid="cancelar-btn"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={submitting || !name.trim()}
            className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)] text-white"
            data-testid="salvar-btn"
          >
            {submitting ? 'Criando...' : 'Criar Quadro'}
          </Button>
        </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
