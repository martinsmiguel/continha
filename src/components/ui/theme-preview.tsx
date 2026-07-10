'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'

interface ThemePreviewProps {
  theme: 'light' | 'dark' | 'system'
  active?: boolean
  className?: string
}

/**
 * Componente que renderiza uma miniatura visual do tema
 * Inspirado no GitHub e Linear
 */
export function ThemePreview({ theme, active = false, className }: ThemePreviewProps) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Durante SSR, renderizamos um placeholder
  if (!mounted) {
    return (
      <div
        className={cn(
          'w-full aspect-[4/3] rounded-lg border-2 border-border/50 bg-muted/50',
          className
        )}
      />
    )
  }

  const effectiveTheme = theme === 'system' ? resolvedTheme : theme
  const isDark = effectiveTheme === 'dark'

  return (
    <div
      className={cn(
        'w-full aspect-[4/3] rounded-lg border-2 overflow-hidden transition-all duration-200',
        active ? 'border-primary ring-2 ring-primary/20' : 'border-border/50 hover:border-border',
        className
      )}
    >
      {/* Browser Chrome */}
      <div
        className={cn(
          'h-6 flex items-center px-2 gap-1.5',
          isDark ? 'bg-[var(--palette-neutral-800)]' : 'bg-[var(--palette-neutral-100)]'
        )}
      >
        <div className="w-2 h-2 rounded-full bg-[var(--palette-red-400)]/80" />
        <div className="w-2 h-2 rounded-full bg-[var(--palette-amber-400)]/80" />
        <div className="w-2 h-2 rounded-full bg-[var(--palette-emerald-400)]/80" />
      </div>

      {/* Content Preview */}
      <div
        className={cn(
          'flex-1 p-2 space-y-2',
          isDark ? 'bg-[var(--palette-neutral-900)]' : 'bg-white'
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <div
            className={cn(
              'w-5 h-5 rounded',
              isDark ? 'bg-[var(--palette-neutral-700)]' : 'bg-[var(--palette-neutral-200)]'
            )}
          />
          <div className="flex-1 space-y-1">
            <div
              className={cn(
                'h-1.5 w-16 rounded',
                isDark ? 'bg-[var(--palette-neutral-700)]' : 'bg-[var(--palette-neutral-200)]'
              )}
            />
            <div
              className={cn(
                'h-1 w-10 rounded',
                isDark ? 'bg-[var(--palette-neutral-800)]' : 'bg-[var(--palette-neutral-100)]'
              )}
            />
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-2 gap-2">
          <div
            className={cn(
              'p-2 rounded space-y-1.5',
              isDark ? 'bg-[var(--palette-neutral-800)]' : 'bg-[var(--palette-neutral-50)]'
            )}
          >
            <div
              className={cn(
                'h-2 w-8 rounded',
                isDark ? 'bg-[var(--palette-emerald-500)]/60' : 'bg-[var(--palette-emerald-500)]/60'
              )}
            />
            <div
              className={cn(
                'h-1.5 w-full rounded',
                isDark ? 'bg-[var(--palette-neutral-700)]' : 'bg-[var(--palette-neutral-200)]'
              )}
            />
          </div>
          <div
            className={cn(
              'p-2 rounded space-y-1.5',
              isDark ? 'bg-[var(--palette-neutral-800)]' : 'bg-[var(--palette-neutral-50)]'
            )}
          >
            <div
              className={cn(
                'h-2 w-8 rounded',
                isDark ? 'bg-[var(--palette-rose-500)]/60' : 'bg-[var(--palette-rose-500)]/60'
              )}
            />
            <div
              className={cn(
                'h-1.5 w-full rounded',
                isDark ? 'bg-[var(--palette-neutral-700)]' : 'bg-[var(--palette-neutral-200)]'
              )}
            />
          </div>
        </div>

        {/* List Items */}
        <div className="space-y-1">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                'h-3 rounded flex items-center px-1.5 gap-1.5',
                isDark ? 'bg-[var(--palette-neutral-800)]/50' : 'bg-[var(--palette-neutral-50)]'
              )}
            >
              <div
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  isDark ? 'bg-[var(--palette-emerald-400)]/70' : 'bg-[var(--palette-emerald-500)]/70'
                )}
              />
              <div
                className={cn(
                  'h-1 flex-1 rounded',
                  isDark ? 'bg-[var(--palette-neutral-700)]' : 'bg-[var(--palette-neutral-200)]'
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
