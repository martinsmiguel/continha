import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { GlassInput } from '../components/base'
import { ArrowLeft, Mail, Send } from 'lucide-react'

export function Invite() {
  const navigate = useNavigate()

  const handleBack = () => {
    navigate('/menu')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Participar de Convite</h1>
          <div className="w-32" />
        </div>

        <GlassCard padding="xl">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-8 h-8 text-white/70" />
              <h2 className="text-2xl font-bold text-white">
                Aceitar Convite
              </h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Código do convite
              </label>
              <GlassInput placeholder="Digite o código do convite" />
            </div>

            <GlassButton className="w-full">
              <Send className="w-5 h-5 inline mr-2" />
              Aceitar Convite
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
