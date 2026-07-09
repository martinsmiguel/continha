'use client'

import {
  Backpack,
  HardHat,
  Compass,
  Sprout,
  Wand2,
  Swords,
  Target,
  Bot,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const AVATAR_CONFIG: Record<string, { key: string; label: string; color: string }> = {
  miner: {
    key: 'miner',
    label: 'Aventureiro',
    color: 'text-[var(--palette-amber-500)]',
  },
  builder: {
    key: 'builder',
    label: 'Construtor',
    color: 'text-[var(--palette-orange-500)]',
  },
  explorer: {
    key: 'explorer',
    label: 'Explorador',
    color: 'text-[var(--palette-sky-500)]',
  },
  farmer: {
    key: 'farmer',
    label: 'Fazendeiro',
    color: 'text-[var(--palette-lime-500)]',
  },
  wizard: {
    key: 'wizard',
    label: 'Mago',
    color: 'text-[var(--palette-violet-500)]',
  },
  knight: {
    key: 'knight',
    label: 'Cavaleiro',
    color: 'text-[var(--palette-red-500)]',
  },
  archer: {
    key: 'archer',
    label: 'Arqueiro',
    color: 'text-[var(--palette-teal-500)]',
  },
  ninja: {
    key: 'ninja',
    label: 'Ninja',
    color: 'text-[var(--palette-slate-400)]',
  },
}

export const AVATAR_KEYS = Object.keys(AVATAR_CONFIG)

export function getAvatarColor(avatarKey: string): string {
  return AVATAR_CONFIG[avatarKey]?.color || 'text-muted-foreground'
}

export function getAvatarLabel(avatarKey: string): string {
  return AVATAR_CONFIG[avatarKey]?.label || 'Desconhecido'
}

interface ProfileAvatarProps {
  avatarKey: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const SIZE_MAP = {
  sm: 'w-8 h-8 [&>svg]:w-[18px] [&>svg]:h-[18px]',
  md: 'w-10 h-10 [&>svg]:w-5 [&>svg]:h-5',
  lg: 'w-12 h-12 [&>svg]:w-6 [&>svg]:h-6',
  xl: 'w-16 h-16 [&>svg]:w-8 [&>svg]:h-8',
}

export function ProfileAvatar({
  avatarKey,
  size = 'md',
  className,
}: ProfileAvatarProps) {
  const color = getAvatarColor(avatarKey)

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center bg-muted shrink-0',
        SIZE_MAP[size],
        className,
      )}
    >
      {avatarKey === 'miner' && <Backpack className={cn('shrink-0', color)} />}
      {avatarKey === 'builder' && <HardHat className={cn('shrink-0', color)} />}
      {avatarKey === 'explorer' && <Compass className={cn('shrink-0', color)} />}
      {avatarKey === 'farmer' && <Sprout className={cn('shrink-0', color)} />}
      {avatarKey === 'wizard' && <Wand2 className={cn('shrink-0', color)} />}
      {avatarKey === 'knight' && <Swords className={cn('shrink-0', color)} />}
      {avatarKey === 'archer' && <Target className={cn('shrink-0', color)} />}
      {avatarKey === 'ninja' && <Bot className={cn('shrink-0', color)} />}
      {!AVATAR_CONFIG[avatarKey] && <Bot className={cn('shrink-0', 'text-muted-foreground')} />}
    </div>
  )
}
