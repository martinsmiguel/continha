'use client'

import { useRef, useEffect, useState } from 'react'
import { motion, useInView, useSpring, useMotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AnimatedCounterProps {
  value: number
  className?: string
  formatFn?: (n: number) => string
  isCents?: boolean  // When true, value is in cents and will be divided by 100
}

const defaultBRLFormat = (n: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

const centsToBRLFormat = (n: number): string => {
  const reais = n / 100
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(reais)
}

export function AnimatedCounter({
  value,
  className,
  formatFn,
  isCents = false,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-10px' })
  const motionValue = useMotionValue(0)
  const effectiveFormatFn = formatFn ?? (isCents ? centsToBRLFormat : defaultBRLFormat)
  const [displayValue, setDisplayValue] = useState(effectiveFormatFn(0))

  const spring = useSpring(motionValue, {
    duration: 1200,
    bounce: 0,
  })

  useEffect(() => {
    if (isInView) {
      motionValue.set(value)
    }
  }, [isInView, motionValue, value])

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplayValue(effectiveFormatFn(Math.round(latest)))
    })
    return unsubscribe
  }, [spring, effectiveFormatFn])

  return (
    <motion.span ref={ref} className={cn('tabular-nums', className)}>
      {displayValue}
    </motion.span>
  )
}
