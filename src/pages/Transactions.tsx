import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { ArrowLeft, Plus, Filter } from 'lucide-react'

export function Transactions() {
  const navigate = useNavigate()
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income' | 'transfer'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all')

  const handleBack = () => {
    navigate('/')
  }

  const handleNewTransaction = () => {
    navigate('/transactions/new')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Transações</h1>
          <GlassButton onClick={handleNewTransaction}>
            <Plus className="w-5 h-5 inline mr-2" />
            Nova Transação
          </GlassButton>
        </div>

        <GlassCard padding="lg" className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-white/70" />
            <h3 className="text-lg font-semibold text-white">Filtros</h3>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-white mb-2">
                Tipo
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--accent-violet)]"
              >
                <option value="all">Todos</option>
                <option value="expense">Despesas</option>
                <option value="income">Receitas</option>
                <option value="transfer">Transferências</option>
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-white mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--accent-violet)]"
              >
                <option value="all">Todos</option>
                <option value="pending">Pendentes</option>
                <option value="confirmed">Confirmados</option>
                <option value="cancelled">Cancelados</option>
              </select>
            </div>
          </div>
        </GlassCard>

        <GlassCard padding="lg">
          <div className="text-center py-12">
            <p className="text-white/70 mb-4">
              Nenhuma transação encontrada
            </p>
            <GlassButton onClick={handleNewTransaction}>
              <Plus className="w-5 h-5 inline mr-2" />
              Adicionar Primeira Transação
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
