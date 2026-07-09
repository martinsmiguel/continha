'use client'

import { useState } from 'react'
import { List, Search, Plus, Upload, Filter, TrendingUp, TrendingDown, DollarSign, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import type { TransactionListProps } from '../types'

export function TransactionList({
  transactions,
  typeFilter,
  statusFilter,
  categoryFilter,
  searchQuery,
  onTypeFilterChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onSearchQueryChange,
  onNew,
  onImport,
  onEdit,
  onDelete,
  centsToBRL,
}: TransactionListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const categories = [...new Set(transactions.map(t => t.category))]

  const filteredTransactions = transactions.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false
    if (statusFilter !== 'all' && t.status !== statusFilter) return false
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!t.description.toLowerCase().includes(q)) return false
    }
    return true
  })

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <List className="w-4 h-4 text-[var(--palette-emerald-500)]" />
                Transacoes
              </CardTitle>
              <CardDescription>{filteredTransactions.length} de {transactions.length} transacoes</CardDescription>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button onClick={onNew} className="flex-1 sm:flex-none">
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Nova</span>
                <span className="sm:hidden">Nova</span>
              </Button>
              <Button variant="outline" onClick={onImport} className="flex-1 sm:flex-none">
                <Upload className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Importar</span>
                <span className="sm:hidden">CSV</span>
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="min-w-0">
        <CardContent className="p-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Filtros:</span>
            </div>

            <Select value={typeFilter} onValueChange={onTypeFilterChange}>
              <SelectTrigger className="h-9 w-full sm:w-[130px] text-xs">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="income">Receitas</SelectItem>
                <SelectItem value="expense">Despesas</SelectItem>
                <SelectItem value="transfer">Transferencias</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="h-9 w-full sm:w-[130px] text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos status</SelectItem>
                <SelectItem value="confirmed">Efetivadas</SelectItem>
                <SelectItem value="pending">Pendentes</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
              <SelectTrigger className="h-9 w-full sm:w-[140px] text-xs">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas categorias</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative w-full sm:w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                className="h-9 pl-9 w-full text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardContent className="p-0 min-w-0">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {transactions.length === 0
                ? 'Nenhuma transacao registrada ainda'
                : 'Nenhuma transacao encontrada com esses filtros'}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTransactions.map((transaction) => {
                const isIncome = transaction.type === 'income'
                const isExpense = transaction.type === 'expense'
                const typeColor = isIncome ? 'text-[var(--palette-emerald-600)]' : isExpense ? 'text-[var(--palette-rose-600)]' : 'text-[var(--palette-sky-600)]'
                const typeBg = isIncome ? 'bg-[var(--palette-emerald-500)]/10' : isExpense ? 'bg-[var(--palette-rose-500)]/10' : 'bg-[var(--palette-sky-500)]/10'
                const TypeIcon = isIncome ? TrendingUp : isExpense ? TrendingDown : DollarSign

                return (
                  <div key={transaction.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-xl ${typeBg} flex items-center justify-center shrink-0`}>
                        <TypeIcon className={`w-5 h-5 ${typeColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{transaction.description}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                          <span>{transaction.category}</span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline">{new Date(transaction.date).toLocaleDateString('pt-BR')}</span>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${
                              transaction.status === 'confirmed'
                                ? 'bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-600)]'
                                : 'bg-[var(--palette-amber-500)]/10 text-[var(--palette-amber-600)]'
                            }`}
                          >
                            {transaction.status === 'confirmed' ? 'Efetivada' : 'Pendente'}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right shrink-0 sm:hidden">
                        <p className={`font-semibold text-sm ${typeColor}`}>
                          {isIncome ? '+' : isExpense ? '-' : ''}{centsToBRL(transaction.amount)}
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:block text-right shrink-0">
                      <p className={`font-semibold text-sm ${typeColor}`}>
                        {isIncome ? '+' : isExpense ? '-' : ''}{centsToBRL(transaction.amount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => onEdit(transaction)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog open={confirmDeleteId === transaction.id} onOpenChange={(open) => { if (!open) setConfirmDeleteId(null) }}>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setConfirmDeleteId(transaction.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir Transacao</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir "{transaction.description}"?
                              Esta acao nao pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setConfirmDeleteId(null)}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                onDelete(transaction.id)
                                setConfirmDeleteId(null)
                              }}
                              className="bg-destructive text-white hover:bg-destructive/90"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
