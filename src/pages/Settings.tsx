import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { ArrowLeft, Settings as SettingsIcon, Palette, Globe, DollarSign } from 'lucide-react'

export function Settings() {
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
          <h1 className="text-3xl font-bold text-white">Configurações</h1>
          <div className="w-32" />
        </div>

        <GlassCard padding="lg">
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <SettingsIcon className="w-8 h-8 text-white/70" />
              <h2 className="text-xl font-semibold text-white">
                Preferências
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <Palette className="w-5 h-5 text-white/70" />
                  <div>
                    <p className="text-white font-medium">Tema</p>
                    <p className="text-sm text-white/70">Escuro</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-white/70" />
                  <div>
                    <p className="text-white font-medium">Idioma</p>
                    <p className="text-sm text-white/70">Português (Brasil)</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-white/70" />
                  <div>
                    <p className="text-white font-medium">Moeda</p>
                    <p className="text-sm text-white/70">Real (BRL)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
