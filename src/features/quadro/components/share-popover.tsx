'use client'

import { useState, useEffect, useMemo } from 'react'
import { Share2, Copy, Search, UserPlus, Download, Check, Code, Mail, FileDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProfileAvatar } from '@/components/profile-avatar'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useNavigationStore } from '@/stores/navigation-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { useAvatarKeyStore } from '@/stores/avatar-key-store'
import { usePlannerStore } from '@/stores/planner-store'
import * as tauri from '@/services/tauri'

type ShareTab = 'code' | 'invite' | 'export'

interface SharePopoverProps {
  plannerId: string
}

const TABS: { key: ShareTab; label: string; icon: React.ElementType }[] = [
  { key: 'code', label: 'Código', icon: Code },
  { key: 'invite', label: 'Convidar', icon: Mail },
  { key: 'export', label: 'Exportar', icon: FileDown },
]

export function SharePopover({ plannerId }: SharePopoverProps) {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ShareTab>('code')
  const [searchQuery, setSearchQuery] = useState('')
  const [codeCopied, setCodeCopied] = useState(false)
  const [inviting, setInviting] = useState(false)

  const { selectedProfileId } = useNavigationStore()
  const avatars = useAvatarStore((s) => s.avatars)
  const getKey = useAvatarKeyStore((s) => s.getKey)
  const planner = usePlannerStore((s) => s.planners.find((p) => p.id === plannerId))

  const shareCode = planner ? planner.id.slice(0, 8).toUpperCase() : ''

  const profiles = useMemo(() => {
    return avatars.map((a) => ({
      id: a.id,
      name: a.name,
      avatar: getKey(a.id) || 'miner',
    }))
  }, [avatars, getKey])

  useEffect(() => {
    if (!open) {
      setActiveTab('code')
      setSearchQuery('')
      setCodeCopied(false)
    }
  }, [open])

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(shareCode)
      setCodeCopied(true)
      toast.success(`Codigo copiado: ${shareCode}`)
      setTimeout(() => setCodeCopied(false), 2000)
    } catch {
      toast.error('Erro ao copiar codigo')
    }
  }

  const handleInvite = async (profileId: string) => {
    if (!selectedProfileId || !planner) {
      toast.error('Nenhum plano selecionado')
      return
    }

    setInviting(true)
    try {
      const result = await tauri.inviteMember(Number(selectedProfileId), {
        planner_id: 1,
        recipient_member_id: Number(profileId),
        role: 'member',
      })
      if (result.success) {
        toast.success('Convite enviado com sucesso')
      } else {
        toast.error(result.error.message)
      }
    } catch (error) {
      toast.error('Erro ao convidar')
    } finally {
      setInviting(false)
    }
  }

  const handleExport = async () => {
    toast.info('Exportação disponível em breve')
  }

  const filteredProfiles = profiles.filter(p =>
    p.id !== selectedProfileId &&
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground shrink-0"
          title="Compartilhar quadro"
        >
          <Share2 className="w-5 h-5" />
        </Button>
      </PopoverTrigger>

      <PopoverContent side="bottom" align="end" sideOffset={8} className="w-80 sm:w-96 p-0 rounded-xl">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[var(--palette-emerald-500)]" />
          <h3 className="font-semibold text-sm">Compartilhar Quadro</h3>
        </div>

        <div className="flex border-b border-border">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors',
                activeTab === key
                  ? 'text-[var(--palette-emerald-600)] border-b-2 border-[var(--palette-emerald-500)]'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {activeTab === 'code' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex-1 font-mono text-base font-bold tracking-widest text-center py-2.5 px-3 rounded-lg bg-muted/50 border border-border">
                  {shareCode}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyCode}
                  className={cn('shrink-0 h-10 w-10', codeCopied && 'border-[var(--palette-emerald-500)] text-[var(--palette-emerald-500)]')}
                >
                  {codeCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Envie este código para quem você quer convidar.
              </p>
            </div>
          )}

          {activeTab === 'invite' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar perfil..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 text-sm"
                />
              </div>

              {filteredProfiles.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {searchQuery ? 'Nenhum perfil encontrado' : 'Nenhum perfil disponível'}
                </p>
              ) : (
                <div className="space-y-1 max-h-[200px] overflow-y-auto">
                  {filteredProfiles.slice(0, 10).map((profile) => (
                    <div
                      key={profile.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <ProfileAvatar avatarKey={profile.avatar} size="sm" />
                      <span className="flex-1 text-sm font-medium truncate">{profile.name}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs shrink-0"
                        disabled={inviting}
                        onClick={() => handleInvite(profile.id)}
                      >
                        <UserPlus className="w-3 h-3 mr-1" />
                        {inviting ? 'Convidando...' : 'Convidar'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-3">
              <Button onClick={handleExport} className="w-full" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Baixar como JSON
              </Button>
              <p className="text-xs text-muted-foreground">
                Exporta todos os dados do quadro para backup.
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
