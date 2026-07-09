'use client'

import { useEffect, useState } from 'react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Plus,
  Upload,
  Settings,
  LogOut,
  Search,
  TrendingUp,
  FileText,
  PieChart,
  Palette,
} from 'lucide-react'
import { useNavigationStore } from '@/stores/navigation-store'
import { useTheme } from 'next-themes'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNewTransaction?: () => void
  onImportCSV?: () => void
}

export function CommandPalette({ open, onOpenChange, onNewTransaction, onImportCSV }: CommandPaletteProps) {
  const { setDashboardTab, navigate } = useNavigationStore()
  const { setTheme, theme } = useTheme()
  const [query, setQuery] = useState('')

  // Reset query when opening
  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const runCommand = (cmd: () => void) => {
    cmd()
    onOpenChange(false)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Digite um comando ou busque..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList className="max-h-[400px]">
        <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>

        <CommandGroup heading="Ações Rápidas">
          <CommandItem
            onSelect={() => runCommand(() => {
              if (onNewTransaction) onNewTransaction()
              else setDashboardTab('transactions')
            })}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
              <Plus className="w-4 h-4 text-[var(--palette-emerald-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Nova Transação</p>
              <p className="text-xs text-muted-foreground">Criar receita, despesa ou transferência</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>N</span>
            </kbd>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => {
              if (onImportCSV) onImportCSV()
              else setDashboardTab('transactions')
            })}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-sky-500)]/10 flex items-center justify-center">
              <Upload className="w-4 h-4 text-[var(--palette-sky-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Importar CSV</p>
              <p className="text-xs text-muted-foreground">Importar transações de arquivo</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>I</span>
            </kbd>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('transactions'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-amber-500)]/10 flex items-center justify-center">
              <Search className="w-4 h-4 text-[var(--palette-amber-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Ver Transações</p>
              <p className="text-xs text-muted-foreground">Listar todas as transações</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>T</span>
            </kbd>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Filtros de Visualização">
          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('transactions'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-[var(--palette-emerald-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Ver Transações</p>
              <p className="text-xs text-muted-foreground">Listar e filtrar transações</p>
            </div>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('overview'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
              <PieChart className="w-4 h-4 text-[var(--palette-emerald-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Dashboard</p>
              <p className="text-xs text-muted-foreground">Visão geral financeira</p>
            </div>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navegação">
          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('overview'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-violet-500)]/10 flex items-center justify-center">
              <PieChart className="w-4 h-4 text-[var(--palette-violet-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Dashboard</p>
              <p className="text-xs text-muted-foreground">Visão geral financeira</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>D</span>
            </kbd>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('reports'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-amber-500)]/10 flex items-center justify-center">
              <FileText className="w-4 h-4 text-[var(--palette-amber-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Relatórios</p>
              <p className="text-xs text-muted-foreground">Análises e gráficos</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>R</span>
            </kbd>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => setDashboardTab('settings'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-slate-500)]/10 flex items-center justify-center">
              <Settings className="w-4 h-4 text-[var(--palette-slate-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Configurações</p>
              <p className="text-xs text-muted-foreground">Ajustes do quadro</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Cmd</span>+<span>,</span>
            </kbd>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Preferências">
          <CommandItem
            onSelect={() => runCommand(() => setTheme(theme === 'dark' ? 'light' : 'dark'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-orange-500)]/10 flex items-center justify-center">
              <Palette className="w-4 h-4 text-[var(--palette-orange-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Alternar Tema</p>
              <p className="text-xs text-muted-foreground">Claro / Escuro</p>
            </div>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Sessão">
          <CommandItem
            onSelect={() => runCommand(() => navigate('launcher-home'))}
            className="gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--palette-slate-500)]/10 flex items-center justify-center">
              <LogOut className="w-4 h-4 text-[var(--palette-slate-500)]" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Voltar ao Launcher</p>
            </div>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium">
              <span>Esc</span>
            </kbd>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
