import type { ReportData } from './report-generator'
import { getAiConfig } from '@/features/quadro/utils/ai-config'

function fmt(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export async function checkOllamaHealth(): Promise<{ ok: boolean; models: string[] }> {
  const cfg = getAiConfig()
  try {
    const res = await fetch(`${cfg.baseUrl}/api/tags`, { signal: AbortSignal.timeout(3000) })
    if (!res.ok) return { ok: false, models: [] }
    const data = await res.json()
    const models: string[] = (data.models || []).map((m: any) => m.name)
    return { ok: models.length > 0, models }
  } catch {
    return { ok: false, models: [] }
  }
}

export async function generateNarrative(
  style: 'resumo-ia' | 'completo-ia',
  report: ReportData,
  months: number,
  model?: string,
): Promise<string> {
  const cfg = getAiConfig()
  const modelName = model || cfg.model || 'gemma3'
  const baseUrl = cfg.baseUrl

  const periodLabel = months > 0 ? `ultimos ${months} meses` : 'todo periodo'

  const dataBlock = `
RESUMO:
- Receitas: ${fmt(report.summary.totalIncome)}
- Despesas: ${fmt(report.summary.totalExpense)}
- Saldo: ${fmt(report.summary.balance)}
- Transacoes: ${report.summary.transactionCount}

LIQUIDEZ:
- Saldo disponivel: ${fmt(report.liquidity.available_balance)}
- Compromissos futuros: ${fmt(report.liquidity.future_commitments)}
- Liquidez real: ${fmt(report.liquidity.real_liquidity)}

EVOLUCAO MENSAL:
${report.monthlyBreakdown.map((m) => `  ${m.month}: Receitas ${fmt(m.income)} | Despesas ${fmt(m.expense)} | Saldo ${fmt(m.balance)}`).join('\n')}

CATEGORIAS:
${report.categoryBreakdown.map((c) => `  ${c.category}: Receitas ${fmt(c.income)} | Despesas ${fmt(c.expense)} | Total ${fmt(c.total)}`).join('\n')}
`

  const systemPrompt = `Voce e um assistente financeiro que analisa dados de relatorios e gera textos claros e objetivos em portugues brasileiro. Use tom profissional e direto. Nao invente numeros. Use apenas os dados fornecidos.`

  const resumoPrompt = `Com base nos dados abaixo, escreva um paragrafo curto (3-4 frases) resumindo a situacao financeira no periodo ${periodLabel}. Destaque o saldo, a liquidez e a categoria de maior movimento.`

  const completoPrompt = `Com base nos dados abaixo (periodo: ${periodLabel}), escreva uma analise financeira completa com:

1. Resumo executivo (2 frases)
2. Analise de receitas e despesas (2-3 frases)
3. Situacao de liquidez (2 frases)
4. Destaque da evolucao mensal (2 frases)
5. Principais categorias (2 frases)

Use tom profissional. Nao invente numeros.`

  const userPrompt = style === 'resumo-ia' ? resumoPrompt : completoPrompt

  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${userPrompt}\n\nDados:\n${dataBlock}` },
        ],
        stream: false,
        options: {
          temperature: 0.3,
          seed: 42,
        },
      }),
      signal: AbortSignal.timeout(30000),
    })

    if (!res.ok) return ''

    const data = await res.json()
    return (data.message?.content || '').trim()
  } catch {
    return ''
  }
}
