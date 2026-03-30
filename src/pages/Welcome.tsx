import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'

export function Welcome() {
  const navigate = useNavigate()

  const handleEnter = () => {
    navigate('/menu')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      <GlassCard padding="xl" className="max-w-md w-full text-center animate-scale-in">
        <h1 className="text-4xl font-bold text-white mb-4">Continha</h1>
        <p className="text-white/80 mb-8">
          Planejador financeiro pessoal e colaborativo
        </p>

        <div className="space-y-4">
          <GlassButton onClick={handleEnter} className="w-full">
            Entrar
          </GlassButton>

          <div className="text-sm text-white/50">
            <p>100% offline • Seguro • Privado</p>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
