import { describe, it, expect } from 'vitest'
import { generateReport } from '@/features/dashboard/utils/report-generator'
import type { ReportData } from '@/features/dashboard/utils/report-generator'

const mockReport: ReportData = {
  summary: { totalIncome: 500000, totalExpense: 300000, balance: 200000, transactionCount: 10 },
  liquidity: { available_balance: 200000, future_commitments: 50000, real_liquidity: 150000 },
  categoryBreakdown: [
    { category: 'Alimentacao', income: 0, expense: 100000, total: -100000 },
    { category: 'Salario', income: 500000, expense: 0, total: 500000 },
  ],
  monthlyBreakdown: [
    { month: '2025-01', income: 100000, expense: 50000, balance: 50000 },
    { month: '2025-02', income: 80000, expense: 60000, balance: 20000 },
  ],
}

describe('report-generator', () => {
  describe('generateReport CSV', () => {
    it('deve gerar CSV com todas as secoes', () => {
      const result = generateReport(mockReport, ['summary', 'liquidity', 'monthly', 'categories'], 'csv')

      expect(result).toContain('RESUMO')
      expect(result).toContain('LIQUIDEZ')
      expect(result).toContain('EVOLUCAO MENSAL')
      expect(result).toContain('CATEGORIAS')
    })

    it('deve gerar CSV apenas com secoes selecionadas', () => {
      const result = generateReport(mockReport, ['summary', 'monthly'], 'csv')

      expect(result).toContain('RESUMO')
      expect(result).toContain('EVOLUCAO MENSAL')
      expect(result).not.toContain('LIQUIDEZ')
      expect(result).not.toContain('CATEGORIAS')
    })

    it('deve incluir valores numericos formatados no CSV', () => {
      const result = generateReport(mockReport, ['summary'], 'csv')

      expect(result).toContain('5.000,00')
      expect(result).toContain('3.000,00')
      expect(result).toContain('2.000,00')
    })
  })

  describe('generateReport Markdown', () => {
    it('deve gerar Markdown com todas as secoes', () => {
      const result = generateReport(mockReport, ['summary', 'liquidity', 'monthly', 'categories'], 'markdown')

      expect(result).toContain('Resumo Financeiro')
      expect(result).toContain('Analise de Liquidez')
      expect(result).toContain('Evolucao Mensal')
      expect(result).toContain('Categorias')
    })

    it('deve gerar Markdown apenas com secoes selecionadas', () => {
      const result = generateReport(mockReport, ['liquidity', 'categories'], 'markdown')

      expect(result).not.toContain('Resumo Financeiro')
      expect(result).toContain('Analise de Liquidez')
      expect(result).not.toContain('Evolucao Mensal')
      expect(result).toContain('Categorias')
    })

    it('deve conter tabelas formatadas no Markdown', () => {
      const result = generateReport(mockReport, ['summary'], 'markdown')

      expect(result).toContain('| Indicador | Valor |')
      expect(result).toContain('Total Receitas')
    })

    it('deve incluir linhas de breakdown mensal no Markdown', () => {
      const result = generateReport(mockReport, ['monthly'], 'markdown')

      expect(result).toContain('2025-01')
      expect(result).toContain('2025-02')
    })

    it('deve incluir linhas de categorias no Markdown', () => {
      const result = generateReport(mockReport, ['categories'], 'markdown')

      expect(result).toContain('Alimentacao')
      expect(result).toContain('Salario')
    })
  })

  describe('generateReport com dados vazios', () => {
    const emptyReport: ReportData = {
      summary: { totalIncome: 0, totalExpense: 0, balance: 0, transactionCount: 0 },
      liquidity: { available_balance: 0, future_commitments: 0, real_liquidity: 0 },
      categoryBreakdown: [],
      monthlyBreakdown: [],
    }

    it('deve gerar CSV com secoes vazias sem erros', () => {
      const result = generateReport(emptyReport, ['summary', 'categories'], 'csv')

      expect(result).toContain('RESUMO')
      expect(result).toContain('CATEGORIAS')
      expect(result).not.toContain('undefined')
      expect(result).not.toContain('null')
    })

    it('deve gerar Markdown com secoes vazias sem erros', () => {
      const result = generateReport(emptyReport, ['monthly', 'categories'], 'markdown')

      expect(result).toContain('Evolucao Mensal')
      expect(result).toContain('Categorias')
      expect(result).not.toContain('undefined')
    })
  })
})
