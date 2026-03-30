import { useNavigate } from 'react-router-dom'
import { useAvatar, usePlanner } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { Plus, User, Mail, Settings, ArrowRight, FolderOpen } from 'lucide-react'

export function Menu() {
  const navigate = useNavigate()
  const { selectedAvatar } = useAvatar()
  const { selectedPlanner } = usePlanner()

  const menuOptions = [
    {
      icon: <FolderOpen className="w-8 h-8" />,
      title: 'Meus Planners',
      description: 'Selecione ou crie planners',
      destination: '/planners',
    },
    {
      icon: <Plus className="w-8 h-8" />,
      title: 'Criar Novo Planejador',
      description: 'Cria perfil + planner',
      destination: '/wizard/create',
    },
    {
      icon: <User className="w-8 h-8" />,
      title: 'Meus Perfis',
      description: 'Acessa perfis existentes',
      destination: '/profiles',
    },
    {
      icon: <Mail className="w-8 h-8" />,
      title: 'Participar de Convite',
      description: 'Aceita convite de outro',
      destination: '/invite',
    },
    {
      icon: <Settings className="w-8 h-8" />,
      title: 'Configurações',
      description: 'Preferências do app',
      destination: '/settings',
    },
  ]

  const handleOptionClick = (destination: string) => {
    navigate(destination)
  }

  const handleContinueWithPlanner = () => {
    if (selectedPlanner) {
      navigate('/')
    }
  }

  const handleLogout = () => {
    navigate('/welcome')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleLogout} variant="ghost">
            Sair do Perfil
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">
            Bem-vindo, {selectedAvatar?.name || 'Usuário'}!
          </h1>
          <div className="w-32" />
        </div>

        {selectedPlanner && (
          <GlassCard padding="lg" className="mb-6 cursor-pointer" onClick={handleContinueWithPlanner}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">
                  Continuar com {selectedPlanner.name}
                </h2>
                <p className="text-white/70">
                  Saldo: R$ {selectedPlanner.totalBalance.toFixed(2)}
                </p>
              </div>
              <ArrowRight className="w-8 h-8 text-white" />
            </div>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {menuOptions.map(option => (
            <GlassCard
              key={option.destination}
              padding="lg"
              variant="hover"
              className="cursor-pointer"
              onClick={() => handleOptionClick(option.destination)}
            >
              <div className="flex items-start space-x-4">
                <div className="text-white">{option.icon}</div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {option.title}
                  </h3>
                  <p className="text-sm text-white/70">{option.description}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  )
}
