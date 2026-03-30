import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { GlassInput } from '../components/base'
import { ArrowLeft, DollarSign, ArrowDown, ArrowUp, ArrowLeftRight, X } from 'lucide-react'

export function NewTransaction() {
  const navigate = useNavigate()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [transactionType, setTransactionType] = useState<'expense' | 'income' | 'transfer'>('expense')
  const [status, setStatus] = useState<'pending' | 'confirmed'>('pending')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'debit' | 'credit' | 'transfer' | 'other'>('debit')
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')

  const handleBack = () => {
    navigate('/transactions')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement transaction creation
    console.log({
      description,
      amount,
      transactionType,
      status,
      paymentMethod,
      transactionDate,
      notes,
    })
    navigate('/transactions')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Nova Transação</h1>
          <div className="w-20" />
        </div>

        <GlassCard padding="xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Descrição
              </label>
              <GlassInput
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Compras do mês"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Valor (R$)
              </label>
              <GlassInput
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Tipo
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setTransactionType('expense')}
                  className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                    transactionType === 'expense'
                      ? 'border-red-400 bg-red-400/20'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <ArrowDown className="w-5 h-5" />
                  <span className="text-white">Despesa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('income')}
                  className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                    transactionType === 'income'
                      ? 'border-green-400 bg-green-400/20'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <ArrowUp className="w-5 h-5" />
                  <span className="text-white">Receita</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('transfer')}
                  className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                    transactionType === 'transfer'
                      ? 'border-blue-400 bg-blue-400/20'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <ArrowLeftRight className="w-5 h-5" />
                  <span className="text-white">Transferência</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Status
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('pending')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    status === 'pending'
                      ? 'border-yellow-400 bg-yellow-400/20'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <span className="text-white">Pendente</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('confirmed')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    status === 'confirmed'
                      ? 'border-green-400 bg-green-400/20'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <span className="text-white">Confirmado</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Método de Pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--accent-violet)]"
              >
                <option value="cash">Dinheiro</option>
                <option value="debit">Débito</option>
                <option value="credit">Crédito</option>
                <option value="transfer">Transferência</option>
                <option value="other">Outro</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Data
              </label>
              <GlassInput
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Notas (opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações adicionais..."
                rows={3}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-[var(--accent-violet)] transition-all"
              />
            </div>

            <div className="flex gap-3">
              <GlassButton onClick={handleBack} variant="ghost" className="flex-1">
                <X className="w-5 h-5 inline mr-2" />
                Cancelar
              </GlassButton>
              <GlassButton type="submit" className="flex-1">
                <DollarSign className="w-5 h-5 inline mr-2" />
                Criar Transação
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
