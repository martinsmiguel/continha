'use client'

import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProfileAvatar } from '@/components/profile-avatar'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import type { DashboardLayoutProps } from '../types'

export function DashboardLayout({
  collapsed,
  onToggleCollapse,
  title,
  pages,
  currentTab,
  onTabChange,
  onBack,
  headerSlot,
  footer,
  profile,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div
        className={cn(
          'border-r border-border bg-card/50 flex flex-col transition-all duration-300 ease-in-out',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Sidebar Header (unico) */}
        <div className={cn('border-b border-border flex items-center shrink-0 gap-1', collapsed ? 'justify-center p-3' : 'p-4')}>
          {!collapsed && (
            <>
              <h2 className="font-bold text-lg truncate flex-1">{title}</h2>
              {headerSlot && <div className="flex items-center gap-1">{headerSlot}</div>}
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="shrink-0 h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {pages.map(({ tab, icon: Icon, label }) => {
            const isActive = currentTab === tab
            return (
              <Button
                key={tab}
                variant={isActive ? 'secondary' : 'ghost'}
                className={cn(
                  'h-10 w-full shrink-0',
                  collapsed ? 'justify-center px-0' : 'justify-start px-3',
                    isActive
                      ? 'bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-500)] hover:bg-[var(--palette-emerald-500)]/15'
                      : 'text-muted-foreground hover:text-foreground'
                )}
                onClick={() => onTabChange(tab)}
              >
                <span className={cn('flex items-center w-full', collapsed ? 'justify-center' : 'gap-3')}>
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{label}</span>}
                </span>
              </Button>
            )
          })}

          <div className="my-3 border-t border-border" />

          <Button
            variant="ghost"
            className={cn(
              'h-10 w-full text-muted-foreground hover:text-foreground',
              collapsed ? 'justify-center px-0' : 'justify-start px-3'
            )}
            onClick={onBack}
          >
            <span className={cn('flex items-center w-full', collapsed ? 'justify-center' : 'gap-3')}>
              <ArrowLeft className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Voltar</span>}
            </span>
          </Button>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-border shrink-0 p-4">
          <div className="flex items-center gap-2">
            <ProfileAvatar avatarKey={profile?.avatar || 'default'} size="sm" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{profile?.name || 'Perfil'}</p>
                <p className="text-xs text-muted-foreground">{profile ? 'Ativo' : 'Sem perfil'}</p>
              </div>
            )}
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-6 overflow-auto min-w-0">{children}</main>
        {footer && (
          <div className="border-t border-border p-3 px-6">{footer}</div>
        )}
      </div>
    </div>
  )
}
