import { useNavigate } from 'react-router-dom'
import { useAvatar, useActiveAvatars } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { LoadingCard } from '../components/ui'
import { ArrowLeft, Plus, User } from 'lucide-react'

export function Profiles() {
  const navigate = useNavigate()
  const { avatars, loading, select } = useAvatar()
  const activeAvatars = useActiveAvatars()

  const handleSelectAvatar = (avatarId: string) => {
    const avatar = avatars.find(a => a.id === avatarId)
    if (avatar) {
      select(avatar)
      navigate('/menu')
    }
  }

  const handleCreateAvatar = () => {
    navigate('/wizard/create')
  }

  const handleBack = () => {
    navigate('/welcome')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <LoadingCard message="Carregando perfis..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Seus Perfis</h1>
          <div className="w-20" />
        </div>

        {activeAvatars.length === 0 ? (
          <GlassCard padding="lg" className="text-center animate-scale-in">
            <User className="w-16 h-16 text-white/50 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-4">
              Nenhum perfil encontrado
            </h2>
            <p className="text-white/70 mb-6">
              Crie seu primeiro perfil para começar
            </p>
            <GlassButton onClick={handleCreateAvatar}>
              <Plus className="w-5 h-5 inline mr-2" />
              Criar Perfil
            </GlassButton>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeAvatars.map(avatar => (
              <GlassCard
                key={avatar.id}
                padding="lg"
                variant="hover"
                className="cursor-pointer"
                onClick={() => handleSelectAvatar(avatar.id)}
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.initials}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {avatar.name}
                    </h3>
                    {avatar.email && (
                      <p className="text-sm text-white/70">{avatar.email}</p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-white/50">
                  Último acesso: {new Date(avatar.lastAccessedAt).toLocaleDateString('pt-BR')}
                </p>
              </GlassCard>
            ))}

            <GlassCard
              padding="lg"
              variant="hover"
              className="cursor-pointer flex items-center justify-center"
              onClick={handleCreateAvatar}
            >
              <div className="text-center">
                <Plus className="w-12 h-12 text-white/50 mx-auto mb-2" />
                <p className="text-white/70">Criar novo perfil</p>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
