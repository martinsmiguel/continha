import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { GlassInput } from '../components/base'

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
            Voltar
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
                {(['expense', 'income', 'transfer'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTransactionType(type)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      transactionType === type
                        ? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/20'
                        : 'border-white/20 hover:border-white/50'
                    }`}
                  >
                    <span className="text-white capitalize">
                      {type === 'expense' ? 'Despesa' : type === 'income' ? 'Receita' : 'Transferência'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Status
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['pending', 'confirmed'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      status === s
                        ? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/20'
                        : 'border-white/20 hover:border-white/50'
                    }`}
                  >
                    <span className="text-white capitalize">
                      {s === 'pending' ? 'Pendente' : 'Confirmado'}
                    </span>
                  </button>
                ))}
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
                Cancelar
              </GlassButton>
              <GlassButton type="submit" className="flex-1">
                Criar Transação
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
