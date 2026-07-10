'use client'

import { motion } from 'framer-motion'
import { Globe, Users, Settings, LogOut, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigationStore } from '@/stores/navigation-store'
import { ProfileAvatar } from '@/components/profile-avatar'
import { NotificationBell } from '@/components/notification-bell'
import { useSelectedProfile } from '@/hooks/use-profile'
import { useQuadroActions } from '@/hooks/use-quadro'

interface MenuItem {
  label: string
  icon: React.ElementType
  view: string
  description: string
  color: string
}

const MENU_ITEMS: MenuItem[] = [
  { label: 'Meus Quadros', icon: Globe, view: 'single-player', description: 'Seus quadros financeiros pessoais', color: 'emerald' },
  { label: 'Quadros Compartilhados', icon: Users, view: 'multi-player', description: 'Quadros compartilhados com outras pessoas', color: 'blue' },
  { label: 'Configurações', icon: Settings, view: 'settings', description: 'Personalize sua experiência', color: 'amber' },
  { label: 'Sair', icon: LogOut, view: 'profile-select', description: 'Voltar à seleção de perfil', color: 'rose' },
]

const COLOR_CLASSES: Record<string, { bg: string; text: string; border: string }> = {
  emerald: { bg: 'bg-[var(--palette-emerald-500)]/10', text: 'text-[var(--palette-emerald-500)]', border: 'hover:border-[var(--palette-emerald-500)]/50' },
  blue: { bg: 'bg-[var(--palette-blue-500)]/10', text: 'text-[var(--palette-blue-500)]', border: 'hover:border-[var(--palette-blue-500)]/50' },
  amber: { bg: 'bg-[var(--palette-amber-500)]/10', text: 'text-[var(--palette-amber-500)]', border: 'hover:border-[var(--palette-amber-500)]/50' },
  rose: { bg: 'bg-[var(--palette-rose-500)]/10', text: 'text-[var(--palette-rose-500)]', border: 'hover:border-[var(--palette-rose-500)]/50' },
}

export function MainMenu() {
  const { navigate } = useNavigationStore()
  const profile = useSelectedProfile()
  const { refreshQuadros } = useQuadroActions()

  const handleMenuClick = (item: MenuItem) => {
    if (item.view === 'profile-select') {
      navigate('launcher-home')
      return
    }
    navigate(item.view as any)
  }

  return (
    <div className="min-h-screen launcher-bg noise-overlay flex flex-col items-center justify-center p-4 relative">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="absolute top-4 left-4 z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate('launcher-home')} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="absolute top-4 right-4 z-10">
        <NotificationBell profileId={profile?.id ?? null} onPlannerAccepted={refreshQuadros} />
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold text-foreground mb-10">
        Continha
      </motion.h1>
      <motion.div initial="hidden" animate="visible" className="w-full max-w-md space-y-3">
        {MENU_ITEMS.map((item, index) => {
          const colors = COLOR_CLASSES[item.color]
          const Icon = item.icon
          return (
            <motion.div key={item.label} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * index }}>
              <motion.div whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }}>
                <Card className={`cursor-pointer card-hover transition-all border-transparent ${colors.border}`} onClick={() => handleMenuClick(item)}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl ${colors.bg} ${colors.text} flex items-center justify-center`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base">{item.label}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <div className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">→</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )
        })}
      </motion.div>
      {profile && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-10">
          <div className="glass rounded-xl px-5 py-3 flex items-center gap-3">
            <ProfileAvatar avatarKey={profile.avatar} size="sm" />
            <div>
              <p className="text-sm font-medium">{profile.name}</p>
              <p className="text-xs text-muted-foreground">Ativo</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
