import { useNavigate, useParams } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { ArrowLeft, Edit, Trash2 } from 'lucide-react'

export function TransactionDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const handleBack = () => {
    navigate('/transactions')
  }

  const handleEdit = () => {
    navigate(`/transactions/${id}/edit`)
  }

  const handleDelete = () => {
    // TODO: Implement delete
    console.log('Delete transaction:', id)
    navigate('/transactions')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Transação #{id}</h1>
          <div className="w-20" />
        </div>

        <GlassCard padding="xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Compras do mês
                </h2>
                <p className="text-white/70">
                  15 de março de 2026
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-red-400">
                  -R$ 150,00
                </p>
                <p className="text-sm text-white/70">
                  Despesa
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-white/70">Status</span>
                <span className="text-white">Pendente</span>
              </div>

              <div className="flex justify-between">
                <span className="text-white/70">Método de Pagamento</span>
                <span className="text-white">Débito</span>
              </div>

              <div className="flex justify-between">
                <span className="text-white/70">Pagador</span>
                <span className="text-white">João</span>
              </div>

              <div className="flex justify-between">
                <span className="text-white/70">Beneficiário</span>
                <span className="text-white">-</span>
              </div>

              {false && (
                <div className="flex justify-between">
                  <span className="text-white/70">Notas</span>
                  <span className="text-white">-</span>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-6 border-t border-white/10">
              <GlassButton onClick={handleEdit} className="flex-1">
                <Edit className="w-4 h-4 inline mr-2" />
                Editar
              </GlassButton>
              <GlassButton onClick={handleDelete} variant="ghost" className="flex-1">
                <Trash2 className="w-4 h-4 inline mr-2" />
                Excluir
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
