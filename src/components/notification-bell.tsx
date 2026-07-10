'use client'

import { useState, useEffect, useCallback } from 'react'
import { Bell, Check, CheckCheck, Trash2, UserPlus, AlertTriangle, LogIn, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import {
  getNotifications,
  markNotificationRead,
  acceptInvitation,
  rejectInvitation,
} from '@/services/tauri'
import type { Notification } from '@/services/tauri'

interface NotificationBellProps {
  profileId: string | null
  onPlannerAccepted?: () => void
}

const TYPE_CONFIG: Record<string, { icon: typeof Bell; color: string; badgeBg: string }> = {
  invitation: { icon: UserPlus, color: 'text-[var(--palette-emerald-500)]', badgeBg: 'bg-[var(--palette-emerald-500)]/10' },
  bill_reminder: { icon: AlertTriangle, color: 'text-[var(--palette-amber-500)]', badgeBg: 'bg-[var(--palette-amber-500)]/10' },
  member_joined: { icon: LogIn, color: 'text-[var(--palette-sky-500)]', badgeBg: 'bg-[var(--palette-sky-500)]/10' },
}

function timeAgo(dateStr: string): string {
  const now = new Date()
  const date = new Date(dateStr)
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)
  if (diffMin < 1) return 'agora'
  if (diffMin < 60) return `${diffMin}min atrás`
  if (diffHour < 24) return `${diffHour}h atrás`
  if (diffDay < 7) return `${diffDay}d atrás`
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function NotificationBell({ profileId, onPlannerAccepted }: NotificationBellProps) {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)

  const unreadCount = notifications.filter(n => !n.is_read).length
  const memberId = profileId ? Number(profileId) : null

  const fetchNotifications = useCallback(async () => {
    if (!memberId) return
    setLoading(true)
    const result = await getNotifications(memberId)
    if (result.success) {
      setNotifications(result.data)
    }
    setLoading(false)
  }, [memberId])

  useEffect(() => {
    if (open) fetchNotifications()
  }, [open, fetchNotifications])

  const handleMarkRead = useCallback(async (id: number) => {
    const result = await markNotificationRead(id)
    if (result.success) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    }
  }, [])

  const handleMarkAllRead = useCallback(async () => {
    for (const n of notifications) {
      if (!n.is_read) await markNotificationRead(n.id)
    }
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    toast.success('Todas as notificações marcadas como lidas')
  }, [notifications])

  const handleReject = useCallback(async (notification: Notification) => {
    const result = await rejectInvitation(notification.invitation_token, notification.planner_db_path)
    if (result.success) {
      setNotifications(prev => prev.filter(n => n.id !== notification.id))
      toast.success('Convite recusado')
    } else {
      toast.error(result.error?.message ?? 'Erro ao recusar convite')
    }
  }, [])

  const handleAccept = useCallback(async (notification: Notification) => {
    if (!memberId) return
    const result = await acceptInvitation(notification.invitation_token, memberId, notification.planner_db_path)
    if (result.success) {
      setNotifications(prev => prev.filter(n => n.id !== notification.id))
      toast.success(`Você entrou no quadro "${notification.planner_name}"`)
      onPlannerAccepted?.()
    } else {
      toast.error(result.error?.message ?? 'Erro ao aceitar convite')
    }
  }, [memberId, onPlannerAccepted])

  if (!profileId) return null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground shrink-0"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[var(--palette-rose-500)] text-white text-[10px] font-bold flex items-center justify-center"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={8}
        className="w-80 sm:w-96 p-0 rounded-xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-sm">Notificações</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-xs h-7 px-2">
              <CheckCheck className="w-3.5 h-3.5 mr-1" />
              Marcar todas
            </Button>
          )}
        </div>

        {/* List */}
        <ScrollArea className="max-h-[350px]">
          {loading ? (
            <div className="p-8 text-center">
              <Loader2 className="w-6 h-6 mx-auto text-muted-foreground animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-8 h-8 mx-auto text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">Nenhuma notificação</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notification) => {
                const config = TYPE_CONFIG[notification.notification_type] || TYPE_CONFIG.member_joined
                const Icon = config.icon
                return (
                  <div key={notification.id} className={cn('p-3 hover:bg-muted/50 transition-colors', !notification.is_read && 'bg-muted/30')}>
                    <div className="flex gap-3">
                      <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5', config.badgeBg)}>
                        <Icon className={cn('w-4 h-4', config.color)} />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn('text-sm leading-snug', !notification.is_read ? 'font-semibold' : 'font-medium text-muted-foreground')}>{notification.title}</p>
                          {!notification.is_read && <div className="w-2 h-2 rounded-full bg-[var(--palette-emerald-500)] shrink-0 mt-1.5" />}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                        <p className="text-[10px] text-muted-foreground/70">{timeAgo(notification.created_at)}</p>
                        <div className="flex items-center gap-1 pt-1">
                          {notification.notification_type === 'invitation' && (
                            <>
                              <Button size="sm" onClick={() => handleAccept(notification)} className="h-6 text-xs bg-[var(--palette-emerald-600)] hover:bg-[var(--palette-emerald-700)] text-white px-2">
                                <UserPlus className="w-3 h-3 mr-1" /> Aceitar
                              </Button>
                              <Button size="sm" onClick={() => handleReject(notification)} className="h-6 text-xs bg-muted hover:bg-muted/80 text-muted-foreground px-2">
                                <Trash2 className="w-3 h-3 mr-1" /> Recusar
                              </Button>
                            </>
                          )}
                          {notification.is_read ? (
                            <Button variant="ghost" size="sm" onClick={() => handleReject(notification)} className="h-6 text-xs px-2 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm" onClick={() => handleMarkRead(notification.id)} className="h-6 text-xs px-2">
                              <Check className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
