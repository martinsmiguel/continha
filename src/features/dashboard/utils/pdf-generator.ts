import type { ReportData, ReportSection } from './report-generator'
import type { PdfTemplate } from './template-service'
import { fillTemplateHeader } from './template-service'

function fmt(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function wrapText(doc: any, text: string, x: number, y: number, maxW: number, lineH: number): number {
  const lines = doc.splitTextToSize(text, maxW)
  for (const line of lines) {
    doc.text(line, x, y)
    y += lineH
  }
  return y
}

export interface GeneratePdfOpts {
  report: ReportData
  sections: ReportSection[]
  template: PdfTemplate
  narrativeText?: string
}

export async function generatePdfBlob(opts: GeneratePdfOpts): Promise<Blob> {
  const { report, sections, template, narrativeText } = opts
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])

  const doc = new jsPDF({
    unit: 'mm',
    format: template.pagina.formato as any,
    orientation: template.pagina.orientacao,
  })

  const [mL, mR] = [template.pagina.margem_mm[3], template.pagina.margem_mm[1]]
  const margin = mL
  const pageW = doc.internal.pageSize.getWidth() - mL - mR
  const corPrim = template.cores.primaria
  const corPos = template.cores.positivo
  const corNeg = template.cores.negativo

  const periodo = ''
  const headerInfo = fillTemplateHeader(template, periodo)

  let y = margin + 5

  function addTitle(text: string) {
    checkPage()
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(corPrim[0], corPrim[1], corPrim[2])
    doc.text(text, margin, y)
    doc.setTextColor(0)
    y += 6
    doc.setDrawColor(200)
    doc.line(margin, y, margin + pageW, y)
    y += 5
  }

  function addRow(label: string, value: string, isPositive = true) {
    checkPage()
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80)
    doc.text(label, margin, y)
    const cor = isPositive ? corPos : corNeg
    doc.setTextColor(cor[0], cor[1], cor[2])
    doc.setFont('helvetica', 'bold')
    doc.text(value, margin + 90, y)
    doc.setTextColor(0)
    y += 5
  }

  function checkPage() {
    if (y > 265) {
      doc.addPage()
      y = margin + 5
    }
  }

  // Title
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(corPrim[0], corPrim[1], corPrim[2])
  doc.text(headerInfo.titulo, margin, y)
  doc.setTextColor(0)
  y += 5
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100)
  doc.text(headerInfo.subtitulo.replace(' - ', '').trim() || `Gerado em ${new Date().toLocaleDateString('pt-BR')}`, margin, y)
  doc.setTextColor(0)
  y += 10

  // IA Narrative (if present)
  if (narrativeText) {
    checkPage()
    addTitle('Analise')
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60)
    y = wrapText(doc, narrativeText, margin, y, pageW, 5)
    doc.setTextColor(0)
    y += 8
  }

  // Summary
  if (sections.includes('summary')) {
    addTitle('Resumo Financeiro')
    addRow('Total Receitas', fmt(report.summary.totalIncome), true)
    addRow('Total Despesas', fmt(report.summary.totalExpense), false)
    addRow('Saldo', fmt(report.summary.balance), report.summary.balance >= 0)
    addRow('Quantidade de transacoes', String(report.summary.transactionCount), true)
    y += 6
  }

  // Liquidity
  if (sections.includes('liquidity')) {
    addTitle('Analise de Liquidez')
    addRow('Saldo disponivel', fmt(report.liquidity.available_balance), report.liquidity.available_balance >= 0)
    addRow('Compromissos futuros', fmt(report.liquidity.future_commitments), false)
    addRow('Liquidez real', fmt(report.liquidity.real_liquidity), report.liquidity.real_liquidity >= 0)
    y += 6
  }

  // Monthly
  if (sections.includes('monthly') && report.monthlyBreakdown.length > 0) {
    checkPage()
    addTitle('Evolucao Mensal')
    autoTable(doc, {
      startY: y,
      head: [['Mes', 'Receitas', 'Despesas', 'Saldo']],
      body: report.monthlyBreakdown.map((m) => [m.month, fmt(m.income), fmt(m.expense), fmt(m.balance)]),
      theme: 'grid',
      headStyles: { fillColor: corPrim, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: margin, right: margin },
      tableWidth: pageW,
    })
    y = (doc as any).lastAutoTable.finalY + 10
  }

  // Categories
  if (sections.includes('categories') && report.categoryBreakdown.length > 0) {
    checkPage()
    addTitle('Categorias')
    autoTable(doc, {
      startY: y,
      head: [['Categoria', 'Receitas', 'Despesas', 'Total']],
      body: report.categoryBreakdown.map((c) => [c.category, fmt(c.income), fmt(c.expense), fmt(c.total)]),
      theme: 'grid',
      headStyles: { fillColor: corPrim, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: margin, right: margin },
      tableWidth: pageW,
    })
  }

  return doc.output('blob')
}
