import { useNavigate } from 'react-router-dom'
import { usePlanner } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { LoadingCard } from '../components/ui'
import { ArrowLeft, Plus, FolderOpen } from 'lucide-react'

export function Planners() {
  const navigate = useNavigate()
  const { planners, loading, select } = usePlanner()

  const handleSelectPlanner = (plannerId: string) => {
    const planner = planners.find(p => p.id === plannerId)
    if (planner) {
      select(planner).then(success => {
        if (success) {
          navigate('/')
        }
      })
    }
  }

  const handleCreatePlanner = () => {
    navigate('/wizard/create')
  }

  const handleBack = () => {
    navigate('/menu')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <LoadingCard message="Carregando planners..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Seus Planners</h1>
          <div className="w-32" />
        </div>

        {planners.length === 0 ? (
          <GlassCard padding="lg" className="text-center">
            <FolderOpen className="w-16 h-16 text-white/50 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-4">
              Nenhum planner encontrado
            </h2>
            <p className="text-white/70 mb-6">
              Crie seu primeiro planner para começar
            </p>
            <GlassButton onClick={handleCreatePlanner}>
              <Plus className="w-5 h-5 inline mr-2" />
              Criar Planner
            </GlassButton>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {planners.map(planner => (
              <GlassCard
                key={planner.id}
                padding="lg"
                variant="hover"
                className="cursor-pointer"
                onClick={() => handleSelectPlanner(planner.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-white">
                    {planner.name}
                  </h3>
                  <FolderOpen className="w-5 h-5 text-white/70" />
                </div>
                <div className="space-y-2 text-sm text-white/70">
                  <p>Saldo: R$ {planner.totalBalance.toFixed(2)}</p>
                  <p>Membros: {planner.memberCount}</p>
                  <p>Transações: {planner.transactionCount}</p>
                  <p>
                    Último acesso: {new Date(planner.lastAccessedAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </GlassCard>
            ))}

            <GlassCard
              padding="lg"
              variant="hover"
              className="cursor-pointer flex items-center justify-center"
              onClick={handleCreatePlanner}
            >
              <div className="text-center">
                <Plus className="w-12 h-12 text-white/50 mx-auto mb-2" />
                <p className="text-white/70">Criar novo planner</p>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
