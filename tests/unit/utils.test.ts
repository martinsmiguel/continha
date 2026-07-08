/**
 * Testes Unitários: Utils
 */

import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('Utils', () => {
  describe('cn', () => {
    it('deve combinar classes', () => {
      expect(cn('foo', 'bar')).toBe('foo bar')
    })
    
    it('deve combinar classes com condicional', () => {
      const isActive = true
      expect(cn('base', isActive && 'active')).toBe('base active')
    })
    
    it('deve lidar com classes false/null/undefined', () => {
      expect(cn('foo', false && 'bar', null, undefined)).toBe('foo')
    })
  })
})
