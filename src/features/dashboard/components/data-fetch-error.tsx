'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface DataFetchErrorProps {
  title?: string
  description?: string
  retry?: () => void
  retrying?: boolean
  variant?: 'default' | 'compact'
  className?: string
}

export function DataFetchError({
  title = 'Erro ao carregar dados',
  description = 'Não foi possível carregar os dados. Verifique o arquivo e tente novamente.',
  retry,
  retrying = false,
  variant = 'default',
  className,
}: DataFetchErrorProps) {
  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={cn(
          'flex items-center gap-3 p-3 rounded-xl border border-[var(--palette-amber-500)]/20 bg-[var(--palette-amber-500)]/5',
          className,
        )}
      >
        <WifiOff className="w-4 h-4 text-[var(--palette-amber-500)] shrink-0" />
        <p className="text-sm text-[var(--palette-amber-700)] dark:text-[var(--palette-amber-400)] flex-1">
          {title}
        </p>
        {retry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={retry}
            disabled={retrying}
            className="h-7 px-2 text-[var(--palette-amber-600)] hover:text-[var(--palette-amber-700)] hover:bg-[var(--palette-amber-500)]/10 shrink-0"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', retrying && 'animate-spin')} />
          </Button>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center justify-center py-14 px-6 text-center',
        className,
      )}
    >
      <div className="w-16 h-16 rounded-2xl bg-[var(--palette-amber-500)]/10 flex items-center justify-center mb-5 ring-1 ring-[var(--palette-amber-500)]/20">
        <AlertTriangle className="w-7 h-7 text-[var(--palette-amber-500)]" />
      </div>
      <h3 className="text-base font-semibold text-foreground/80 mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-[280px] mb-6 leading-relaxed">
        {description}
      </p>
      {retry && (
        <Button
          variant="outline"
          size="sm"
          onClick={retry}
          disabled={retrying}
          className="gap-2 rounded-lg font-medium"
        >
          <RefreshCw className={cn('w-4 h-4', retrying && 'animate-spin')} />
          {retrying ? 'Tentando novamente...' : 'Tentar novamente'}
        </Button>
      )}
    </motion.div>
  )
}
