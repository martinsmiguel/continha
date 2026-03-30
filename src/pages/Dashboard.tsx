import { useNavigate } from 'react-router-dom'
import { usePlanner } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { ArrowRight, DollarSign, Users, Target, Menu as MenuIcon, LogOut } from 'lucide-react'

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
              <MenuIcon className="w-5 h-5" />
            </GlassButton>
            <h1 className="text-3xl font-bold text-white">
              {selectedPlanner.name}
            </h1>
          </div>
          <GlassButton onClick={handleLogout} variant="ghost">
            <LogOut className="w-5 h-5" />
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <GlassCard padding="lg" className="cursor-pointer" onClick={() => navigate('/transactions')}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Saldo Atual</h3>
              <DollarSign className="w-5 h-5 text-white/70" />
            </div>
            <p className="text-3xl font-bold text-white">
              R$ {selectedPlanner.totalBalance.toFixed(2)}
            </p>
          </GlassCard>

          <GlassCard padding="lg" className="cursor-pointer" onClick={() => navigate('/members')}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Membros</h3>
              <Users className="w-5 h-5 text-white/70" />
            </div>
            <p className="text-3xl font-bold text-white">
              {selectedPlanner.memberCount}
            </p>
          </GlassCard>

          <GlassCard padding="lg" className="cursor-pointer" onClick={() => navigate('/goals')}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Metas</h3>
              <Target className="w-5 h-5 text-white/70" />
            </div>
            <p className="text-3xl font-bold text-white">
              0
            </p>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <GlassCard padding="lg" className="cursor-pointer" onClick={() => navigate('/transactions')}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Transações</h2>
              <ArrowRight className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/70">
              {selectedPlanner.transactionCount} transações registradas
            </p>
          </GlassCard>

          <GlassCard padding="lg" className="cursor-pointer" onClick={() => navigate('/goals')}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Metas</h2>
              <ArrowRight className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/70">
              Acompanhe seus objetivos financeiros
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
