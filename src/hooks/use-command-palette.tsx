'use client'

import { useState, useEffect, useCallback } from 'react'

interface UseCommandPaletteOptions {
  onNewTransaction?: () => void
  onImportCSV?: () => void
}

export function useCommandPalette(options?: UseCommandPaletteOptions) {
  const [open, setOpen] = useState(false)

  const toggle = useCallback(() => {
    setOpen((prev) => !prev)
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === 'k') {
        e.preventDefault()
        toggle()
        return
      }
      if (meta && e.key === 'n') {
        e.preventDefault()
        options?.onNewTransaction?.()
        return
      }
      if (meta && e.key === 'i') {
        e.preventDefault()
        options?.onImportCSV?.()
        return
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [toggle, options])

  return {
    open,
    setOpen,
    toggle,
  }
}
