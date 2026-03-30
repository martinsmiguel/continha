import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAvatar, usePlanner } from '../hooks'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { GlassInput } from '../components/base'
import { ArrowLeft, User, FolderOpen, X } from 'lucide-react'

export function WizardCreate() {
  const navigate = useNavigate()
  const { create: createAvatar } = useAvatar()
  const { create: createPlanner } = usePlanner()

  const [step, setStep] = useState(1)
  const [avatarName, setAvatarName] = useState('')
  const [avatarEmail, setAvatarEmail] = useState('')
  const [avatarColor, setAvatarColor] = useState('#7C3AED')
  const [plannerName, setPlannerName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const colorOptions = [
    '#7C3AED', // violet
    '#14B8A6', // teal
    '#F87171', // coral
    '#60A5FA', // blue
    '#FBBF24', // yellow
    '#A78BFA', // purple
    '#34D399', // green
    '#F472B6', // pink
  ]

  const handleBack = () => {
    if (step === 1) {
      navigate('/menu')
    } else {
      setStep(step - 1)
    }
  }

  const handleContinue = async () => {
    setError('')

    if (step === 1) {
      if (!avatarName.trim()) {
        setError('Nome do perfil é obrigatório')
        return
      }
      setStep(2)
    } else if (step === 2) {
      if (!plannerName.trim()) {
        setError('Nome do planner é obrigatório')
        return
      }

      setLoading(true)
      try {
        const avatar = await createAvatar({
          name: avatarName,
          email: avatarEmail || undefined,
          color: avatarColor,
        })

        if (avatar) {
          const planner = await createPlanner(
            plannerName,
            avatar.id,
            avatarName,
            avatarEmail || undefined
          )

          if (planner) {
            navigate('/')
          } else {
            setError('Falha ao criar planner')
          }
        } else {
          setError('Falha ao criar perfil')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao criar planner')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleSkip = () => {
    navigate('/menu')
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <div className="text-white/80">
            Passo {step} de 2
          </div>
          <div className="w-20" />
        </div>

        <GlassCard padding="xl">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-8 h-8 text-white/70" />
                <h2 className="text-2xl font-bold text-white">
                  Criar Perfil
                </h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Nome
                </label>
                <GlassInput
                  value={avatarName}
                  onChange={(e) => setAvatarName(e.target.value)}
                  placeholder="Seu nome"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Email (opcional)
                </label>
                <GlassInput
                  value={avatarEmail}
                  onChange={(e) => setAvatarEmail(e.target.value)}
                  placeholder="seu@email.com"
                  type="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Cor do avatar
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAvatarColor(color)}
                      className={`w-full aspect-square rounded-lg border-2 transition-all ${
                        avatarColor === color
                          ? 'border-white scale-110'
                          : 'border-transparent hover:border-white/50'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {avatarName && (
                <div className="flex items-center justify-center space-x-4 p-4 bg-white/5 rounded-lg">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {getInitials(avatarName)}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{avatarName}</p>
                    {avatarEmail && (
                      <p className="text-sm text-white/70">{avatarEmail}</p>
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm">
                  <X className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              <GlassButton onClick={handleContinue} disabled={loading} className="w-full">
                {loading ? 'Criando...' : 'Continuar'}
              </GlassButton>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <FolderOpen className="w-8 h-8 text-white/70" />
                <h2 className="text-2xl font-bold text-white">
                  Criar Planner
                </h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Nome do planner
                </label>
                <GlassInput
                  value={plannerName}
                  onChange={(e) => setPlannerName(e.target.value)}
                  placeholder="Ex: Finanças da Família"
                />
              </div>

              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-sm text-white/70 mb-2">
                  Você está criando um planner para:
                </p>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {getInitials(avatarName)}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{avatarName}</p>
                    {avatarEmail && (
                      <p className="text-sm text-white/70">{avatarEmail}</p>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm">
                  <X className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-3">
                <GlassButton onClick={handleContinue} disabled={loading} className="w-full">
                  {loading ? 'Criando...' : 'Criar Planner'}
                </GlassButton>

                <GlassButton onClick={handleSkip} variant="ghost" className="w-full">
                  Pular por agora
                </GlassButton>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
