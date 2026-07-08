import completo from '../pdf-templates/completo.json'
import simples from '../pdf-templates/simples.json'
import membros from '../pdf-templates/membros.json'
import type { ReportSection } from './report-generator'

export interface PdfTemplatePage {
  formato: string
  orientacao: 'portrait' | 'landscape'
  margem_mm: [number, number, number, number]
}

export interface PdfTemplateCores {
  primaria: [number, number, number]
  positivo: [number, number, number]
  negativo: [number, number, number]
  fundo_tabela?: [number, number, number]
}

export interface PdfTemplateCabecalho {
  titulo: string
  subtitulo: string
}

export interface PdfTemplateFormatacao {
  negativos: string
  decimais: number
  data: string
}

export interface PdfTemplate {
  id: string
  nome: string
  descricao: string
  pagina: PdfTemplatePage
  cores: PdfTemplateCores
  secoes: ReportSection[]
  cabecalho: PdfTemplateCabecalho
  formatacao: PdfTemplateFormatacao
}

export type ReportStyle = 'tabelas' | 'resumo-ia' | 'completo-ia'

const templates: PdfTemplate[] = [
  completo as PdfTemplate,
  simples as PdfTemplate,
  membros as PdfTemplate,
]

const styleLabels: Record<ReportStyle, string> = {
  'tabelas': 'Apenas tabelas',
  'resumo-ia': 'Tabelas + Resumo IA',
  'completo-ia': 'Tabelas + Analise IA',
}

export function getTemplates(): PdfTemplate[] {
  return templates
}

export function getTemplate(id: string): PdfTemplate | undefined {
  return templates.find((t) => t.id === id)
}

export function getStyleLabels(): Record<ReportStyle, string> {
  return styleLabels
}

export function getStyleLabel(style: ReportStyle): string {
  return styleLabels[style]
}

export function fillTemplateHeader(tmpl: PdfTemplate, periodo: string): { titulo: string; subtitulo: string } {
  return {
    titulo: tmpl.cabecalho.titulo.replace('{{periodo}}', periodo),
    subtitulo: tmpl.cabecalho.subtitulo.replace('{{periodo}}', periodo),
  }
}
