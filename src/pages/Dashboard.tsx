import { useNavigate } from 'react-router-dom'
import { usePlanner } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'

export function Dashboard() {
  const navigate = useNavigate()
  const { selectedPlanner } = usePlanner()

  const handleMenu = () => {
    navigate('/menu')
  }

  const handleLogout = () => {
    navigate('/welcome')
  }

  if (!selectedPlanner) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <GlassCard padding="lg" className="text-center">
          <h2 className="text-xl font-semibold text-white mb-4">
            Nenhum planner selecionado
          </h2>
          <p className="text-white/70 mb-6">
            Selecione um planner para continuar
          </p>
          <GlassButton onClick={() => navigate('/planners')}>
            Selecionar Planner
          </GlassButton>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <GlassButton onClick={handleMenu} variant="ghost">
              Menu
            </GlassButton>
            <h1 className="text-3xl font-bold text-white">
              {selectedPlanner.name}
            </h1>
          </div>
          <GlassButton onClick={handleLogout} variant="ghost">
            Sair
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <GlassCard padding="lg">
            <h3 className="text-lg font-semibold text-white mb-2">Saldo Atual</h3>
            <p className="text-3xl font-bold text-white">
              R$ {selectedPlanner.totalBalance.toFixed(2)}
            </p>
          </GlassCard>

          <GlassCard padding="lg">
            <h3 className="text-lg font-semibold text-white mb-2">Membros</h3>
            <p className="text-3xl font-bold text-white">
              {selectedPlanner.memberCount}
            </p>
          </GlassCard>

          <GlassCard padding="lg">
            <h3 className="text-lg font-semibold text-white mb-2">Transações</h3>
            <p className="text-3xl font-bold text-white">
              {selectedPlanner.transactionCount}
            </p>
          </GlassCard>
        </div>

        <GlassCard padding="lg">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Transações Recentes</h2>
            <GlassButton onClick={() => navigate('/transactions')}>
              Ver Todas
            </GlassButton>
          </div>

          <div className="text-center py-12">
            <p className="text-white/70 mb-4">
              Nenhuma transação registrada ainda
            </p>
            <GlassButton onClick={() => navigate('/transactions/new')}>
              Adicionar Transação
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
