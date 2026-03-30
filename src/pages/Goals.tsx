import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { ArrowLeft, Plus, Target, X } from 'lucide-react'

export function Goals() {
  const navigate = useNavigate()
  const [showAddModal, setShowAddModal] = useState(false)

  const handleBack = () => {
    navigate('/')
  }

  const handleAddGoal = () => {
    setShowAddModal(true)
  }

  const handleCancelAdd = () => {
    setShowAddModal(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Metas</h1>
          <GlassButton onClick={handleAddGoal}>
            <Plus className="w-5 h-5 inline mr-2" />
            Nova Meta
          </GlassButton>
        </div>

        <GlassCard padding="lg">
          <div className="text-center py-12">
            <p className="text-white/70 mb-4">
              Nenhuma meta criada ainda
            </p>
            <GlassButton onClick={handleAddGoal}>
              <Target className="w-5 h-5 inline mr-2" />
              Criar Primeira Meta
            </GlassButton>
          </div>
        </GlassCard>

        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <GlassCard padding="xl" className="max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Nova Meta
                </h2>
                <GlassButton onClick={handleCancelAdd} variant="ghost" className="p-2">
                  <X className="w-5 h-5" />
                </GlassButton>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Nome da Meta
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Viagem de férias"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-[var(--accent-violet)] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Valor Alvo (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-[var(--accent-violet)] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Categoria
                  </label>
                  <select className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--accent-violet)] transition-all">
                    <option value="emergency">Emergência</option>
                    <option value="vacation">Férias</option>
                    <option value="purchase">Compra</option>
                    <option value="education">Educação</option>
                    <option value="other">Outro</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <GlassButton onClick={handleCancelAdd} variant="ghost" className="flex-1">
                    Cancelar
                  </GlassButton>
                  <GlassButton className="flex-1">
                    Criar Meta
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
