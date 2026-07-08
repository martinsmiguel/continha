import { describe, it, expect } from 'vitest'
import { generateCSV } from '@/features/dashboard/components/reports-tab'
import { centsToBRL } from '@/lib/transaction-engine'

const mockReport = {
  summary: { totalIncome: 500000, totalExpense: 300000, balance: 200000, transactionCount: 10 },
  liquidity: { available_balance: 200000, future_commitments: 50000, real_liquidity: 150000 },
  categoryBreakdown: [
    { category: 'Alimentacao', income: 0, expense: 100000, total: -100000 },
    { category: 'Salario', income: 500000, expense: 0, total: 500000 },
    { category: 'Transporte', income: 0, expense: 50000, total: -50000 },
  ],
  monthlyBreakdown: [
    { month: '2025-01', income: 100000, expense: 50000, balance: 50000 },
    { month: '2025-02', income: 80000, expense: 60000, balance: 20000 },
  ],
}

describe('generateCSV', () => {
  it('deve incluir secao RESUMO com valores formatados', () => {
    const csv = generateCSV(mockReport, centsToBRL)

    expect(csv).toContain('RESUMO')
    expect(csv).toContain('Total Receitas')
    expect(csv).toContain('Total Despesas')
    expect(csv).toContain('Saldo')
  })

  it('deve incluir secao LIQUIDEZ', () => {
    const csv = generateCSV(mockReport, centsToBRL)

    expect(csv).toContain('LIQUIDEZ')
    expect(csv).toContain('Saldo disponivel')
    expect(csv).toContain('Compromissos futuros')
    expect(csv).toContain('Liquidez real')
  })

  it('deve incluir secao EVOLUCAO MENSAL com cabecalho e linhas', () => {
    const csv = generateCSV(mockReport, centsToBRL)

    expect(csv).toContain('EVOLUCAO MENSAL')
    expect(csv).toContain('Mes,Receitas,Despesas,Saldo')
    expect(csv).toContain('2025-01')
    expect(csv).toContain('2025-02')
  })

  it('deve incluir secao CATEGORIAS com cabecalho e linhas', () => {
    const csv = generateCSV(mockReport, centsToBRL)

    expect(csv).toContain('CATEGORIAS')
    expect(csv).toContain('Categoria,Receitas,Despesas,Total')
    expect(csv).toContain('Alimentacao')
    expect(csv).toContain('Salario')
    expect(csv).toContain('Transporte')
  })

  it('deve conter valores de centavos formatados como moeda', () => {
    const csv = generateCSV(mockReport, centsToBRL)

    expect(csv).toContain('5.000,00')
    expect(csv).toContain('3.000,00')
    expect(csv).toContain('2.000,00')
    expect(csv).toContain('1.000,00')
    expect(csv).toContain('500,00')
  })

  it('deve lidar com report vazio sem erros', () => {
    const emptyReport = {
      summary: { totalIncome: 0, totalExpense: 0, balance: 0, transactionCount: 0 },
      liquidity: { available_balance: 0, future_commitments: 0, real_liquidity: 0 },
      categoryBreakdown: [],
      monthlyBreakdown: [],
    }

    const csv = generateCSV(emptyReport, centsToBRL)

    expect(csv).toContain('RESUMO')
    expect(csv).toContain('CATEGORIAS')
    expect(csv).toContain('EVOLUCAO MENSAL')
    expect(csv).not.toContain('undefined')
    expect(csv).not.toContain('null')
  })
})
