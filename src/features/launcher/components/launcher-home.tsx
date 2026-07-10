'use client'

import { motion } from 'framer-motion'
import { Settings, ScrollText, Circle, UserPlus, ChevronRight, ExternalLink } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useNavigationStore } from '@/stores/navigation-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { ProfileAvatar } from '@/components/profile-avatar'
import { useSelectedProfile } from '@/hooks/use-profile'
import { APP_NAME, APP_VERSION, APP_TAGLINE, APP_REPOSITORY_URL } from '@/lib/app-meta'
import { useChangelog } from '@/hooks'

export function LauncherHome() {
  const { navigate, selectProfile, selectedProfileId } = useNavigationStore()
  const selectedAvatar = useAvatarStore((s) => s.selectedAvatar)
  const selectedProfile = useSelectedProfile()
  const changelog = useChangelog()

  // Sync selectedProfileId from persisted selectedAvatar (migration safety)
  useEffect(() => {
    if (selectedAvatar && !selectedProfileId) {
      selectProfile(selectedAvatar.id)
    }
  }, [selectedAvatar, selectedProfileId, selectProfile])

  const handleOpen = () => {
    if (!selectedProfile) return
    navigate('main-menu')
  }

  return (
    <div className="min-h-screen launcher-bg noise-overlay flex flex-col relative">
      <div className="relative z-10 flex items-center justify-end gap-1 p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('settings')} className="text-muted-foreground hover:text-foreground">
          <Settings className="w-5 h-5" />
        </Button>
      </div>
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <motion.div initial={{ opacity: 0.7, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="space-y-8">
            <div className="space-y-2">
              <h1 className="text-6xl md:text-7xl font-black bg-gradient-to-r from-[var(--palette-emerald-400)] via-[var(--palette-emerald-300)] to-[var(--palette-teal-400)] bg-clip-text text-transparent leading-tight">
                Continha
              </h1>
              <p className="text-muted-foreground text-lg">{APP_TAGLINE}</p>
            </div>
            <motion.div whileHover={selectedProfile ? { scale: 1.05 } : {}} whileTap={selectedProfile ? { scale: 0.95 } : {}}>
              <Button onClick={handleOpen} disabled={!selectedProfile} className={`w-full h-20 text-2xl font-black tracking-wider rounded-xl ${selectedProfile ? 'bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-500)] text-white btn-glow' : 'bg-muted text-muted-foreground cursor-not-allowed'}`}>
                ABRIR
              </Button>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              {selectedProfile ? (
                <button onClick={() => navigate('profile-select')} className="glass rounded-xl p-4 flex items-center gap-3 w-full text-left hover:bg-accent/50 transition-colors group">
                  <ProfileAvatar avatarKey={selectedProfile.avatar} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedProfile.name}</p>
                    <p className="text-xs text-muted-foreground">Perfil selecionado</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              ) : (
                <button onClick={() => navigate('profile-select')} className="glass rounded-xl p-4 flex items-center gap-3 w-full text-left hover:bg-accent/50 transition-colors group border border-dashed border-border">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">Nenhum perfil selecionado</p>
                    <p className="text-xs text-muted-foreground">Clique para selecionar ou criar</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              )}
            </motion.div>
          </motion.div>
          <motion.div initial={{ opacity: 0.7, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <Card className="glass overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ScrollText className="w-4 h-4 text-[var(--palette-emerald-500)]" />
                  Notas da Versão
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ScrollArea className="h-[400px] pr-2">
                  <div className="space-y-6 pr-2 pb-6">
                    {changelog.map((item, index) => (
                      <motion.div key={item.version} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + index * 0.1 }}>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs font-mono bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-500)] border-[var(--palette-emerald-500)]/20">{item.version}</Badge>
                          <span className="text-xs text-muted-foreground">{item.date}</span>
                        </div>
                        <h4 className="font-semibold text-sm mb-2">{item.title}</h4>
                        <ul className="space-y-1.5">
                          {item.changes.map((change, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <Circle className="w-1.5 h-1.5 mt-1.5 fill-current text-[var(--palette-emerald-500)] shrink-0" />
                              <span>{change}</span>
                            </li>
                          ))}
                        </ul>
                        {index < changelog.length - 1 && <Separator className="mt-4" />}
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
                {APP_REPOSITORY_URL && (
                  <a
                    href={`${APP_REPOSITORY_URL}/blob/main/CHANGELOG.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View full changelog
                  </a>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
      <motion.div initial={{ opacity: 0.7 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="relative z-10 text-center pb-4">
        <p className="text-xs text-muted-foreground">{`${APP_NAME} v${APP_VERSION}`}</p>
      </motion.div>
    </div>
  )
}
