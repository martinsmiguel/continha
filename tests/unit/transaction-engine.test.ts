/**
 * Testes Unitários: Transaction Engine
 */

import { describe, it, expect } from 'vitest'
import { centsToBRL } from '@/lib/transaction-engine'

describe('Transaction Engine', () => {
  describe('centsToBRL', () => {
    it('deve converter centavos para Real', () => {
      expect(centsToBRL(100)).toContain('1,00')
      expect(centsToBRL(1500)).toContain('15,00')
      expect(centsToBRL(10000)).toContain('100,00')
    })
    
    it('deve lidar com zero', () => {
      expect(centsToBRL(0)).toContain('0,00')
    })
  })
})
