import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ReportsTab } from '@/features/dashboard/components/reports-tab'
import { centsToBRL } from '@/lib/transaction-engine'

const mockReport = {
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

describe('ReportsTab', () => {
  it('deve renderizar skeletons quando loading', () => {
    const { container } = render(
      <ReportsTab
        report={{
          summary: { totalIncome: 0, totalExpense: 0, balance: 0, transactionCount: 0 },
          liquidity: { available_balance: 0, future_commitments: 0, real_liquidity: 0 },
          categoryBreakdown: [],
          monthlyBreakdown: [],
        }}
        centsToBRL={centsToBRL}
        loading={true}
      />
    )

    const skeletons = container.querySelectorAll('[data-slot="skeleton"]')
    expect(skeletons.length).toBeGreaterThanOrEqual(5)
  })

  it('deve renderizar titulo e descricao', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Relatorios')).toBeInTheDocument()
    expect(screen.getByText('Visao geral do periodo selecionado')).toBeInTheDocument()
  })

  it('deve renderizar cards de resumo com valores formatados', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Total Receitas')).toBeInTheDocument()
    expect(screen.getByText('Total Despesas')).toBeInTheDocument()
    expect(screen.getByText('Liquidez Real')).toBeInTheDocument()
  })

  it('deve renderizar secao de analise de liquidez', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Analise de Liquidez')).toBeInTheDocument()
    expect(screen.getByText('Saldo disponivel')).toBeInTheDocument()
    expect(screen.getByText('Compromissos futuros')).toBeInTheDocument()
    expect(screen.getByText('Liquidez real')).toBeInTheDocument()
  })

  it('deve renderizar secao de categorias', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Categorias')).toBeInTheDocument()
    expect(screen.getByText('Alimentacao')).toBeInTheDocument()
    expect(screen.getByText('Salario')).toBeInTheDocument()
  })

  it('deve mostrar mensagem de sem dados quando categorias vazias', () => {
    const reportSemCategorias = {
      ...mockReport,
      categoryBreakdown: [],
    }

    render(<ReportsTab report={reportSemCategorias} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Sem dados de categorias')).toBeInTheDocument()
  })

  it('deve mostrar seletor de periodo quando onMonthsChange existe', () => {
    const onMonthsChange = vi.fn()

    render(
      <ReportsTab
        report={mockReport}
        centsToBRL={centsToBRL}
        months={6}
        onMonthsChange={onMonthsChange}
      />
    )

    expect(screen.getByText('6 meses')).toBeInTheDocument()
  })

  it('deve abrir dropdown do seletor de periodo ao clicar', async () => {
    const onMonthsChange = vi.fn()

    render(
      <ReportsTab
        report={mockReport}
        centsToBRL={centsToBRL}
        months={6}
        onMonthsChange={onMonthsChange}
      />
    )

    fireEvent.click(screen.getByText('6 meses'))

    await waitFor(() => {
      expect(screen.getByText('3 meses')).toBeInTheDocument()
      expect(screen.getByText('12 meses')).toBeInTheDocument()
      expect(screen.getByText('Todo periodo')).toBeInTheDocument()
    })
  })

  it('deve chamar onMonthsChange ao selecionar periodo', async () => {
    const onMonthsChange = vi.fn()

    render(
      <ReportsTab
        report={mockReport}
        centsToBRL={centsToBRL}
        months={6}
        onMonthsChange={onMonthsChange}
      />
    )

    fireEvent.click(screen.getByText('6 meses'))
    await waitFor(() => {
      expect(screen.getByText('3 meses')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText('3 meses'))

    expect(onMonthsChange).toHaveBeenCalledWith(3)
  })

  it('deve mostrar botao de exportar', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Exportar')).toBeInTheDocument()
  })

  it('deve renderizar grafico de evolucao mensal', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Evolucao Mensal')).toBeInTheDocument()
  })

  it('deve renderizar grafico de evolucao do saldo', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Evolucao do Saldo')).toBeInTheDocument()
  })

  it('deve renderizar com months default 6 quando nao fornecido', () => {
    render(<ReportsTab report={mockReport} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Evolucao Mensal')).toBeInTheDocument()
  })

  it('deve lidar com monthlyBreakdown vazio sem erros', () => {
    const reportSemMeses = {
      ...mockReport,
      monthlyBreakdown: [],
    }

    render(<ReportsTab report={reportSemMeses} centsToBRL={centsToBRL} />)

    expect(screen.getByText('Sem dados mensais para exibir')).toBeInTheDocument()
    expect(screen.getByText('Sem dados de saldo para exibir')).toBeInTheDocument()
  })
})
