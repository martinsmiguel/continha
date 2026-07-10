'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, User, Trash2, ShieldCheck, Palette, Check } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { APP_NAME, APP_VERSION, APP_DESCRIPTION, TECH_STACK } from '@/lib/app-meta'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useNavigationStore } from '@/stores/navigation-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { useAvatarKeyStore } from '@/stores/avatar-key-store'
import { toast } from 'sonner'
import { ProfileAvatar } from '@/components/profile-avatar'
import { ThemePreview } from '@/components/ui/theme-preview'
import { cn } from '@/lib/utils'

const themeOptions = [
  { value: 'light', label: 'Claro', description: 'Tema claro com alto contraste' },
  { value: 'dark', label: 'Escuro', description: 'Tema escuro para uso noturno' },
  { value: 'system', label: 'Automático', description: 'Segue preferência do sistema' },
] as const

type ThemeValue = typeof themeOptions[number]['value']

export function Settings() {
  const { selectedProfileId, navigate, reset } = useNavigationStore()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')

  const selectedAvatar = useAvatarStore((s) => s.selectedAvatar)
  const hardDelete = useAvatarStore((s) => s.hardDelete)
  const getKey = useAvatarKeyStore((s) => s.getKey)

  if (!mounted) {
    queueMicrotask(() => setMounted(true))
  }

  const profileData = selectedAvatar
    ? {
        id: selectedAvatar.id,
        name: selectedAvatar.name,
        avatar: getKey(selectedAvatar.id) || 'miner',
        createdAt: selectedAvatar.createdAt,
      }
    : null

  const handleDeleteProfile = async () => {
    if (!selectedProfileId) return
    setDeleting(true)
    const ok = await hardDelete(selectedProfileId)
    if (ok) {
      toast.success('Perfil excluído com sucesso')
      reset()
      navigate('launcher-home')
    } else {
      toast.error('Erro ao excluir perfil')
    }
    setDeleting(false)
  }

  const handleBack = () => {
    navigate('main-menu')
  }

  const currentTheme = (mounted ? theme : 'system') as ThemeValue

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 p-6 relative z-10 border-b bg-background/80 backdrop-blur-sm"
      >
  <Button
    variant="ghost"
    size="icon"
    onClick={handleBack}
    className="text-muted-foreground hover:text-foreground shrink-0"
  >
    <ArrowLeft className="w-5 h-5" />
  </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">Configurações</h1>
          <p className="text-sm text-muted-foreground hidden sm:block">
            Personalize sua experiência no Continha
          </p>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 p-6">
        <div className="max-w-4xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Tabs List */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex mb-8">
                <TabsTrigger value="profile" className="gap-2">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Perfil</span>
                  <span className="sm:hidden">Perfil</span>
                </TabsTrigger>
                <TabsTrigger value="appearance" className="gap-2">
                  <Palette className="w-4 h-4" />
                  <span className="hidden sm:inline">Aparência</span>
                  <span className="sm:hidden">Aparência</span>
                </TabsTrigger>
              </TabsList>
            </motion.div>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6 mt-0">
              {/* Profile Info Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Perfil Atual</CardTitle>
                        <CardDescription>Suas informações de perfil</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {profileData ? (
                      <div className="flex items-center gap-4">
                        <ProfileAvatar avatarKey={profileData.avatar} size="xl" />
                        <div className="flex-1 min-w-0">
                          <p className="text-lg font-semibold truncate">{profileData.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Criado em {new Date(profileData.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                          <Badge variant="secondary" className="mt-2 text-xs">
                            ID: {profileData.id.slice(0, 8)}...
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4">
                        <Skeleton className="w-16 h-16 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-6 w-40" />
                          <Skeleton className="h-4 w-60" />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Danger Zone */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-destructive/20">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <CardTitle className="text-base text-destructive">Zona de Perigo</CardTitle>
                        <CardDescription>Ações irreversíveis para sua conta</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={deleting}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir Perfil
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir Perfil Permanentemente</AlertDialogTitle>
                          <AlertDialogDescription>
Tem certeza que deseja excluir o perfil <strong>{profileData?.name || ''}</strong>?
Todos os quadros financeiros e transações associados também serão excluídos.
                            Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteProfile}
                            disabled={deleting}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            {deleting ? 'Excluindo...' : 'Sim, excluir permanentemente'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Appearance Tab */}
            <TabsContent value="appearance" className="space-y-6 mt-0">
              {/* Theme Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Palette className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Tema</CardTitle>
                        <CardDescription>Escolha o tema que melhor combina com você</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {themeOptions.map((t) => {
                        const isActive = currentTheme === t.value
                        return (
                          <button
                            key={t.value}
                            onClick={() => setTheme(t.value)}
                            className={cn(
                              'group relative flex flex-col gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200',
                              isActive
                                ? 'border-primary bg-primary/5'
                                : 'border-border/50 hover:border-border hover:bg-accent/50'
                            )}
                          >
                            {/* Active Indicator */}
                            {isActive && (
                              <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-3 h-3 text-primary-foreground" />
                              </div>
                            )}

                            {/* Preview */}
                            <ThemePreview
                              theme={t.value}
                              active={isActive}
                              className="w-full"
                            />

                            {/* Label */}
                            <div>
                              <p className={cn(
                                'font-medium text-sm',
                                isActive && 'text-primary'
                              )}>
                                {t.label}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {t.description}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    {/* Current Theme Info */}
                    <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border/50">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Tema atual: </span>
                        {currentTheme === 'system'
                          ? `Automático (${resolvedTheme === 'dark' ? 'Escuro' : 'Claro'})`
                          : currentTheme === 'dark' ? 'Escuro' : 'Claro'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

            </TabsContent>

            {/* About Section (shown in both tabs) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6"
            >
              <Card className="bg-muted/30 border-dashed">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
                      <span className="text-xl font-black bg-gradient-to-r from-[var(--palette-emerald-400)] to-[var(--palette-teal-400)] bg-clip-text text-transparent">
                        C
                      </span>
                    </div>
                    <div>
                      <CardTitle className="text-base">{APP_NAME}</CardTitle>
                      <CardDescription>v{APP_VERSION}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
{APP_DESCRIPTION}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {TECH_STACK.map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
