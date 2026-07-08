'use client'

import { useState, useEffect } from 'react'
import { Moon, Sun, Monitor, ChevronDown } from 'lucide-react'
import { useTheme } from 'next-themes'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ghost' | 'outline' | 'subtle'
  className?: string
  showLabel?: boolean
}

const themes = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
]

export function ThemeToggle({
  size = 'md',
  variant = 'ghost',
  className,
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currentTheme = mounted ? theme || 'system' : 'system'
  const currentResolved = mounted ? resolvedTheme : 'dark'
  const currentIcon = currentTheme === 'dark' || currentTheme === 'system' && currentResolved === 'dark' ? Moon : Sun

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-10 w-10',
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }

  const buttonVariants = {
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    outline: 'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground',
    subtle: 'bg-muted/50 hover:bg-muted',
  }

  const Icon = currentIcon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            sizeClasses[size],
            buttonVariants[variant],
            showLabel && 'w-auto px-3 gap-2',
            className
          )}
          aria-label="Alternar tema"
        >
          <Icon className={cn(iconSizes[size], 'transition-all')} />
          {showLabel && (
            <span className="text-sm font-medium hidden md:inline">
              {currentTheme === 'system' ? 'Sistema' : currentTheme === 'dark' ? 'Escuro' : 'Claro'}
            </span>
          )}
          {showLabel && <ChevronDown className="w-3 h-3 opacity-50" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {themes.map((t) => {
          const ThemeIcon = t.icon
          const isActive = currentTheme === t.value
          return (
            <DropdownMenuItem
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={cn(
                'flex items-center gap-3 cursor-pointer',
                isActive && 'bg-accent text-accent-foreground'
              )}
            >
              <ThemeIcon className="w-4 h-4" />
              <span className="flex-1">{t.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
