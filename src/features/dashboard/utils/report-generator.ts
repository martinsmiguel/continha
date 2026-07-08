export interface ReportData {
  summary: { totalIncome: number; totalExpense: number; balance: number; transactionCount: number }
  liquidity: { available_balance: number; future_commitments: number; real_liquidity: number }
  categoryBreakdown: { category: string; income: number; expense: number; total: number }[]
  monthlyBreakdown: { month: string; income: number; expense: number; balance: number }[]
  memberBreakdown?: { profileId: string; name: string; income: number; expense: number; balance: number }[]
}

export type ReportSection = 'summary' | 'liquidity' | 'monthly' | 'categories'

export type ExportFormat = 'csv' | 'markdown' | 'pdf'

function centsToBRLCell(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const SUMMARY_TMPL = `## Resumo Financeiro

| Indicador | Valor |
|-----------|-------|
| Total Receitas | \`{{totalIncome}}\` |
| Total Despesas | \`{{totalExpense}}\` |
| Saldo | \`{{balance}}\` |
| Quantidade de transacoes | \`{{transactionCount}}\` |`

const LIQUIDITY_TMPL = `## Analise de Liquidez

| Indicador | Valor |
|-----------|-------|
| Saldo disponivel | \`{{availableBalance}}\` |
| Compromissos futuros | \`{{futureCommitments}}\` |
| Liquidez real | \`{{realLiquidity}}\` |`

const MONTHLY_TMPL = `## Evolucao Mensal

| Mes | Receitas | Despesas | Saldo |
|-----|----------|----------|-------|
{{monthlyRows}}`

const CATEGORIES_TMPL = `## Categorias

| Categoria | Receitas | Despesas | Total |
|-----------|----------|----------|-------|
{{categoryRows}}`

function fillTemplate(tmpl: string, values: Record<string, string>): string {
  let result = tmpl
  for (const [key, val] of Object.entries(values)) {
    result = result.split(`{{${key}}}`).join(val)
  }
  return result
}

function generateCSVSection(report: ReportData, sections: ReportSection[]): string {
  const lines: string[] = []

  if (sections.includes('summary')) {
    lines.push('RESUMO')
    lines.push('Indicador,Valor')
    lines.push(`Total Receitas,${centsToBRLCell(report.summary.totalIncome)}`)
    lines.push(`Total Despesas,${centsToBRLCell(report.summary.totalExpense)}`)
    lines.push(`Saldo,${centsToBRLCell(report.summary.balance)}`)
    lines.push(`Transacoes,${report.summary.transactionCount}`)
    lines.push('')
  }

  if (sections.includes('liquidity')) {
    lines.push('LIQUIDEZ')
    lines.push('Indicador,Valor')
    lines.push(`Saldo disponivel,${centsToBRLCell(report.liquidity.available_balance)}`)
    lines.push(`Compromissos futuros,${centsToBRLCell(report.liquidity.future_commitments)}`)
    lines.push(`Liquidez real,${centsToBRLCell(report.liquidity.real_liquidity)}`)
    lines.push('')
  }

  if (sections.includes('monthly')) {
    lines.push('EVOLUCAO MENSAL')
    lines.push('Mes,Receitas,Despesas,Saldo')
    for (const m of report.monthlyBreakdown) {
      lines.push(`${m.month},${centsToBRLCell(m.income)},${centsToBRLCell(m.expense)},${centsToBRLCell(m.balance)}`)
    }
    lines.push('')
  }

  if (sections.includes('categories')) {
    lines.push('CATEGORIAS')
    lines.push('Categoria,Receitas,Despesas,Total')
    for (const c of report.categoryBreakdown) {
      lines.push(`${c.category},${centsToBRLCell(c.income)},${centsToBRLCell(c.expense)},${centsToBRLCell(c.total)}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

function generateMarkdownSection(report: ReportData, sections: ReportSection[]): string {
  const parts: string[] = []

  if (sections.includes('summary')) {
    parts.push(fillTemplate(SUMMARY_TMPL, {
      totalIncome: centsToBRLCell(report.summary.totalIncome),
      totalExpense: centsToBRLCell(report.summary.totalExpense),
      balance: centsToBRLCell(report.summary.balance),
      transactionCount: String(report.summary.transactionCount),
    }))
  }

  if (sections.includes('liquidity')) {
    parts.push(fillTemplate(LIQUIDITY_TMPL, {
      availableBalance: centsToBRLCell(report.liquidity.available_balance),
      futureCommitments: centsToBRLCell(report.liquidity.future_commitments),
      realLiquidity: centsToBRLCell(report.liquidity.real_liquidity),
    }))
  }

  if (sections.includes('monthly')) {
    const rows = report.monthlyBreakdown.map(m =>
      `| ${m.month} | ${centsToBRLCell(m.income)} | ${centsToBRLCell(m.expense)} | ${centsToBRLCell(m.balance)} |`
    ).join('\n')
    parts.push(fillTemplate(MONTHLY_TMPL, { monthlyRows: rows || '| - | - | - | - |' }))
  }

  if (sections.includes('categories')) {
    const rows = report.categoryBreakdown.map(c =>
      `| ${c.category} | ${centsToBRLCell(c.income)} | ${centsToBRLCell(c.expense)} | ${centsToBRLCell(c.total)} |`
    ).join('\n')
    parts.push(fillTemplate(CATEGORIES_TMPL, { categoryRows: rows || '| - | - | - | - |' }))
  }

  return parts.join('\n\n')
}

export function generateReport(
  report: ReportData,
  sections: ReportSection[],
  format: ExportFormat,
): string {
  if (format === 'csv') {
    return generateCSVSection(report, sections)
  }
  return generateMarkdownSection(report, sections)
}
