'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Sparkles, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigationStore } from '@/stores/navigation-store'
import { ProfileAvatar, AVATAR_KEYS, AVATAR_CONFIG } from '@/components/profile-avatar'
import { toast } from 'sonner'
import { useProfiles, useProfileActions } from '@/hooks/use-profile'
import { useAvatarStore } from '@/stores/avatar-store'

export function ProfileSelect() {
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newAvatar, setNewAvatar] = useState('miner')
  const [creating, setCreating] = useState(false)

  const { navigate, selectProfile: selectAppProfile } = useNavigationStore()
  const { profiles } = useProfiles()
  const { createProfile, selectProfile } = useProfileActions()
  const loadAll = useAvatarStore((s) => s.loadAll)

  useEffect(() => {
    loadAll().finally(() => setLoading(false))
  }, [loadAll])

  const handleSelectProfile = (id: string) => {
    const profile = profiles.find((p) => p.id === id)
    if (profile) {
      selectProfile(profile)
      selectAppProfile(profile.id)
      navigate('launcher-home')
    }
  }

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return

    setCreating(true)
    const result = await createProfile(newName.trim(), newAvatar)
    if (result) {
      toast.success(`Perfil "${result.name}" criado!`)
      setNewName('')
      setNewAvatar('miner')
      setDialogOpen(false)
    } else {
      toast.error('Erro ao criar perfil')
    }
    setCreating(false)
  }

  return (
    <div className="min-h-screen launcher-bg noise-overlay flex items-center justify-center p-4 relative">
      <div className="w-full max-w-2xl relative z-10">
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[var(--palette-emerald-400)] via-[var(--palette-emerald-300)] to-[var(--palette-teal-400)] bg-clip-text text-transparent mb-3">
            Continha
          </h1>
          <p className="text-muted-foreground text-lg">Selecione seu perfil para continuar</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={`skeleton-${i}`} className="overflow-hidden">
                <CardContent className="p-4 flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-muted animate-pulse" />
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))
          ) : (
            profiles.map((profile, index) => (
              <motion.div key={profile.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: index * 0.05 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Card className="cursor-pointer card-hover hover:border-[var(--palette-emerald-500)]/50 overflow-hidden group" onClick={() => handleSelectProfile(profile.id)}>
                  <CardContent className="p-4 flex flex-col items-center gap-3">
                    <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }} className="group-hover:scale-110 transition-transform">
                      <ProfileAvatar avatarKey={profile.avatar} size="xl" />
                    </motion.div>
                    <p className="font-semibold text-sm text-center truncate w-full">{profile.name}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <Button onClick={() => setDialogOpen(true)} className="w-full h-14 text-base glass hover:bg-[var(--palette-emerald-500)]/10 border-dashed border-2 border-[var(--palette-emerald-500)]/30 hover:border-[var(--palette-emerald-500)]/60" variant="ghost">
            <Plus className="w-5 h-5 mr-2" />
            Criar Novo Perfil
          </Button>
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-center text-xs text-muted-foreground mt-6 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" />
          Controle financeiro multiusuário
        </motion.p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">Criar Novo Perfil</DialogTitle>
            <DialogDescription>Escolha um nome e um avatar para seu perfil.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Nome do Perfil</Label>
              <Input id="profile-name" placeholder="Ex: Maria" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={20} autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Avatar</Label>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_KEYS.map((key) => {
                  const config = AVATAR_CONFIG[key]
                  return (
                    <motion.button key={key} type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setNewAvatar(key)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all relative ${newAvatar === key ? 'border-[var(--palette-emerald-500)] bg-[var(--palette-emerald-500)]/10' : 'border-border hover:border-[var(--palette-emerald-500)]/30'}`}
                    >
                      {newAvatar === key && (
                        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--palette-emerald-500)] flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                      <ProfileAvatar avatarKey={key} size="md" />
                      <span className="text-[10px] text-muted-foreground font-medium">{config.label}</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={creating || !newName.trim()} className="bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)] text-white">
                {creating ? 'Criando...' : 'Criar Perfil'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
