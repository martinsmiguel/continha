'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: React.ElementType
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center justify-center py-14 px-6 text-center',
        className,
      )}
    >
      {/* (Artigo 2) Make text pop: softer, more defined icon container */}
      <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-5 ring-1 ring-border/50">
        <Icon className="w-7 h-7 text-muted-foreground/40" />
      </div>
      {/* (Artigo 1) Hierarquia Visual: clear title hierarchy */}
      <h3 className="text-base font-semibold text-foreground/80 mb-1.5">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-[280px] mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <Button onClick={action.onClick} size="sm" className="rounded-lg font-medium">
          {action.label}
        </Button>
      )}
    </motion.div>
  )
}
