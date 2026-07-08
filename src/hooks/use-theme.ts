'use client'

import { useEffect, useState, useCallback } from 'react'

export type Theme = 'light' | 'dark' | 'system'

interface UseThemeReturn {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
  toggleTheme: () => void
  isDark: boolean
}

const THEME_STORAGE_KEY = 'continha-theme'

export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<Theme>('system')
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)

  // Resolve o tema atual baseado na preferência
  const resolveTheme = useCallback((currentTheme: Theme): 'light' | 'dark' => {
    if (currentTheme === 'system') {
      if (typeof window === 'undefined') return 'light'
      return window.matchMedia('(prefers-color-scheme: dark)').matches 
        ? 'dark' 
        : 'light'
    }
    return currentTheme
  }, [])

  // Aplica o tema ao documento
  const applyTheme = useCallback((newTheme: Theme) => {
    if (typeof window === 'undefined') return
    
    const root = window.document.documentElement
    const resolved = resolveTheme(newTheme)
    
    // Remove a classe de transição temporariamente para evitar FOUC
    root.classList.remove('theme-transition')
    
    // Aplica o tema
    if (resolved === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    
    setResolvedTheme(resolved)
    
    // Re-adiciona a transição após um frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.add('theme-transition')
      })
    })
  }, [resolveTheme])

  // Set theme function
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme)
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme)
      applyTheme(newTheme)
    }
  }, [applyTheme])

  // Toggle entre light e dark
  const toggleTheme = useCallback(() => {
    const newTheme = resolvedTheme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }, [resolvedTheme, setTheme])

  // Inicialização
  useEffect(() => {
    setMounted(true)
    
    if (typeof window === 'undefined') return
    
    // Carrega tema salvo
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
    const initialTheme = savedTheme || 'system'
    
    setThemeState(initialTheme)
    applyTheme(initialTheme)
    
    // Listener para mudanças de preferência do sistema
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme('system')
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [applyTheme, theme])

  // Previne hidratação incorreta
  if (!mounted) {
    return {
      theme: 'system',
      setTheme: () => {},
      resolvedTheme: 'light',
      toggleTheme: () => {},
      isDark: false,
    }
  }

  return {
    theme,
    setTheme,
    resolvedTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
  }
}
