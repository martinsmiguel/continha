import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ExportDialog } from '@/features/dashboard/components/export-dialog'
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

function centsToBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

describe('ExportDialog', () => {
  it('deve renderizar titulo e descricao quando aberto', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText('Exportar Relatorio')).toBeInTheDocument()
  })

  it('deve mostrar secoes de exportacao como checkboxes', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText('Resumo financeiro')).toBeInTheDocument()
    expect(screen.getByText('Analise de liquidez')).toBeInTheDocument()
    expect(screen.getByText('Evolucao mensal')).toBeInTheDocument()
    expect(screen.getByText('Categorias')).toBeInTheDocument()
  })

  it('deve mostrar opcoes de formato', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText('CSV (planilha)')).toBeInTheDocument()
  })

  it('deve mostrar periodo informado', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={3}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText(/Ultimos 3 meses/)).toBeInTheDocument()
  })

  it('deve mostrar "Todo periodo" quando months=0', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={0}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText(/Todo periodo/)).toBeInTheDocument()
  })

  it('deve mostrar preview em tempo real', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText(/Preview/)).toBeInTheDocument()
    expect(screen.getByText(/RESUMO/)).toBeInTheDocument()
  })

  it('deve ter botoes Cancelar e Exportar', () => {
    render(
      <ExportDialog
        open={true}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.getByText('Cancelar')).toBeInTheDocument()
    expect(screen.getByText('Exportar')).toBeInTheDocument()
  })

  it('deve chamar onOpenChange ao clicar Cancelar', () => {
    const onOpenChange = vi.fn()

    render(
      <ExportDialog
        open={true}
        onOpenChange={onOpenChange}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    fireEvent.click(screen.getByText('Cancelar'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('nao deve renderizar conteudo quando fechado', () => {
    render(
      <ExportDialog
        open={false}
        onOpenChange={vi.fn()}
        report={mockReport}
        months={6}
        centsToBRL={centsToBRL}
      />
    )

    expect(screen.queryByText('Exportar Relatorio')).not.toBeInTheDocument()
  })
})
