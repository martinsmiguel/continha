import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '../components/base'
import { GlassButton } from '../components/base'
import { GlassInput } from '../components/base'
import { ArrowLeft, Plus, UserPlus, X } from 'lucide-react'

export function Members() {
  const navigate = useNavigate()
  const [showAddModal, setShowAddModal] = useState(false)
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberEmail, setNewMemberEmail] = useState('')

  const handleBack = () => {
    navigate('/')
  }

  const handleAddMember = () => {
    setShowAddModal(true)
  }

  const handleSubmitMember = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement member creation
    console.log({
      name: newMemberName,
      email: newMemberEmail,
    })
    setShowAddModal(false)
    setNewMemberName('')
    setNewMemberEmail('')
  }

  const handleCancelAdd = () => {
    setShowAddModal(false)
    setNewMemberName('')
    setNewMemberEmail('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <GlassButton onClick={handleBack} variant="ghost">
            <ArrowLeft className="w-5 h-5" />
          </GlassButton>
          <h1 className="text-3xl font-bold text-white">Membros</h1>
          <GlassButton onClick={handleAddMember}>
            <Plus className="w-5 h-5 inline mr-2" />
            Adicionar Membro
          </GlassButton>
        </div>

        <GlassCard padding="lg">
          <div className="text-center py-12">
            <p className="text-white/70 mb-4">
              Nenhum membro encontrado
            </p>
            <GlassButton onClick={handleAddMember}>
              <UserPlus className="w-5 h-5 inline mr-2" />
              Adicionar Primeiro Membro
            </GlassButton>
          </div>
        </GlassCard>

        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <GlassCard padding="xl" className="max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Adicionar Membro
                </h2>
                <GlassButton onClick={handleCancelAdd} variant="ghost" className="p-2">
                  <X className="w-5 h-5" />
                </GlassButton>
              </div>

              <form onSubmit={handleSubmitMember} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Nome
                  </label>
                  <GlassInput
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder="Nome do membro"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Email (opcional)
                  </label>
                  <GlassInput
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                  />
                </div>

                <div className="flex gap-3">
                  <GlassButton onClick={handleCancelAdd} variant="ghost" className="flex-1">
                    Cancelar
                  </GlassButton>
                  <GlassButton type="submit" className="flex-1">
                    Adicionar
                  </GlassButton>
                </div>
              </form>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
