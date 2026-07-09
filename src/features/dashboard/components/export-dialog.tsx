'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { FileDown, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { ReportPreview } from './report-preview'
import { generateReport } from '../utils/report-generator'
import { generatePdfBlob } from '../utils/pdf-generator'
import { getTemplates, getTemplate, getStyleLabel } from '../utils/template-service'
import { checkOllamaHealth, generateNarrative } from '../utils/narrative-generator'
import type { ReportData, ReportSection, ExportFormat } from '../utils/report-generator'
import type { ReportStyle } from '../utils/template-service'
import type { MemberInfo } from '../types'

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  report: ReportData
  months: number
  members?: MemberInfo[]
  memberId?: string
}

type SectionKey = ReportSection

const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Resumo financeiro',
  liquidity: 'Analise de liquidez',
  monthly: 'Evolucao mensal',
  categories: 'Categorias',
}

const TEMPLATES = getTemplates()

export function ExportDialog({ open, onOpenChange, report, months, members = [], memberId = 'all' }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>('csv')
  const [templateId, setTemplateId] = useState<string>('completo')
  const [style, setStyle] = useState<ReportStyle>('tabelas')
  const [sections, setSections] = useState<Record<SectionKey, boolean>>({
    summary: true,
    liquidity: true,
    monthly: true,
    categories: true,
  })
  const [exporting, setExporting] = useState(false)
  const [ollamaOk, setOllamaOk] = useState<boolean | null>(null)

  // Check Ollama health when PDF + IA style is selected
  useEffect(() => {
    if (format === 'pdf' && (style === 'resumo-ia' || style === 'completo-ia')) {
      checkOllamaHealth().then((h) => setOllamaOk(h.ok))
    } else {
      setOllamaOk(null)
    }
  }, [format, style])

  // When template changes, update sections
  useEffect(() => {
    const tmpl = getTemplate(templateId)
    if (tmpl) {
      const newSections = { summary: false, liquidity: false, monthly: false, categories: false }
      for (const s of tmpl.secoes) {
        newSections[s] = true
      }
      setSections(newSections)
    }
  }, [templateId])

  const selectedSections = useMemo(() => {
    return (Object.keys(sections) as SectionKey[]).filter((s) => sections[s])
  }, [sections])

  const previewContent = useMemo(() => {
    if (selectedSections.length === 0) return ''
    return generateReport(report, selectedSections, format)
  }, [report, selectedSections, format])

  const toggleSection = useCallback((section: SectionKey) => {
    setSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }, [])

  const handleDownload = useCallback((content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 500)
  }, [])

  const handleExport = useCallback(async () => {
    if (selectedSections.length === 0) {
      toast.error('Selecione ao menos uma seccao para exportar')
      return
    }

    setExporting(true)
    const dateStr = new Date().toISOString().split('T')[0]

    if (format === 'csv') {
      const bom = '\uFEFF'
      handleDownload(bom + previewContent, `relatorio_financeiro_${dateStr}.csv`, 'text/csv;charset=utf-8;')
      toast.success('CSV exportado com sucesso')
      setExporting(false)
      onOpenChange(false)
      return
    }

    if (format === 'markdown') {
      handleDownload(previewContent, `relatorio_financeiro_${dateStr}.md`, 'text/markdown;charset=utf-8;')
      toast.success('Markdown exportado com sucesso')
      setExporting(false)
      onOpenChange(false)
      return
    }

    // PDF
    const tmpl = getTemplate(templateId) || TEMPLATES[0]

    // Generate IA narrative if requested
    let narrativeText: string | undefined
    if (style === 'resumo-ia' || style === 'completo-ia') {
      toast.loading('Gerando analise com IA...')
      const text = await generateNarrative(style, report, months)
      toast.dismiss()
      if (text) {
        narrativeText = text
      } else {
        toast.error('IA indisponivel. Gerando apenas tabelas.')
      }
    }

    try {
      const blob = await generatePdfBlob({ report, sections: selectedSections, template: tmpl, narrativeText })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `relatorio_financeiro_${dateStr}.pdf`
      a.style.display = 'none'
      document.body.appendChild(a)
      a.click()
      setTimeout(() => {
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }, 500)

      if (narrativeText) {
        toast.success('PDF com analise IA salvo na pasta de downloads.')
      } else {
        toast.success('PDF salvo na pasta de downloads do navegador.')
      }
    } catch {
      toast.error('Erro ao gerar PDF. Tente novamente.')
    }
    setExporting(false)
    onOpenChange(false)
  }, [format, templateId, style, selectedSections, previewContent, report, months, onOpenChange, handleDownload])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDown className="w-5 h-5" />
            Exportar Relatorio
          </DialogTitle>
          <DialogDescription>
            Escolha o formato, template e as secoes para exportar. O preview e atualizado ao vivo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0 overflow-hidden">
          {/* Config panel */}
          <div className="space-y-5 overflow-y-auto pr-2">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Formato de exportacao</Label>
              <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (planilha)</SelectItem>
                  <SelectItem value="markdown">Markdown (resumo)</SelectItem>
                  <SelectItem value="pdf">PDF (imprimir)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {members.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-medium">Membro</Label>
                <Select value={memberId} onValueChange={() => {}}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.profileId} value={m.profileId}>
                        {m.profile.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {format === 'pdf' && (
              <>
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Template</Label>
                  <Select value={templateId} onValueChange={setTemplateId}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPLATES.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {getTemplate(templateId)?.descricao}
                  </p>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">Estilo</Label>
                  <Select value={style} onValueChange={(v) => setStyle(v as ReportStyle)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tabelas">Apenas tabelas</SelectItem>
                      <SelectItem value="resumo-ia" disabled={ollamaOk === false}>
                        Tabelas + Resumo IA {ollamaOk === false ? '(indisponivel)' : ''}
                      </SelectItem>
                      <SelectItem value="completo-ia" disabled={ollamaOk === false}>
                        Tabelas + Analise IA {ollamaOk === false ? '(indisponivel)' : ''}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {ollamaOk === false && (
                    <p className="text-xs text-[var(--palette-amber-600)]">Ollama nao detectado. Instale e inicie o Ollama para usar IA.</p>
                  )}
                  {ollamaOk === true && (
                    <p className="text-xs text-[var(--palette-emerald-600)]">Ollama disponivel.</p>
                  )}
                </div>
              </>
            )}

            <div className="space-y-3">
              <Label className="text-sm font-medium">Secoes para incluir</Label>
              <div className="space-y-3">
                {(Object.keys(SECTION_LABELS) as SectionKey[]).map((key) => (
                  <div key={key} className="flex items-center gap-3">
                    <Checkbox
                      id={`section-${key}`}
                      checked={sections[key]}
                      onCheckedChange={() => toggleSection(key)}
                    />
                    <Label htmlFor={`section-${key}`} className="text-sm font-normal cursor-pointer">
                      {SECTION_LABELS[key]}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground space-y-1">
              <p><span className="font-medium text-foreground">Periodo:</span> {months > 0 ? `Ultimos ${months} meses` : 'Todo periodo'}</p>
              <p><span className="font-medium text-foreground">Membro:</span> {memberId === 'all' ? 'Todos' : members.find(m => m.profileId === memberId)?.profile.name || 'Todos'}</p>
              <p><span className="font-medium text-foreground">Formato:</span> {format === 'csv' ? 'CSV' : format === 'markdown' ? 'Markdown' : 'PDF'}</p>
              {format === 'pdf' && (
                <>
                  <p><span className="font-medium text-foreground">Template:</span> {getTemplate(templateId)?.nome}</p>
                  <p><span className="font-medium text-foreground">Estilo:</span> {getStyleLabel(style)}</p>
                </>
              )}
              <p><span className="font-medium text-foreground">Secoes:</span> {selectedSections.length === 4 ? 'Todas' : selectedSections.length === 0 ? 'Nenhuma' : selectedSections.map(s => SECTION_LABELS[s]).join(', ')}</p>
            </div>
          </div>

          {/* Preview panel */}
          <div className="border border-border rounded-lg overflow-hidden flex flex-col">
            <div className="px-4 py-2 bg-muted/30 border-b border-border text-xs font-medium text-muted-foreground">
              Preview {format === 'csv' ? '(CSV)' : format === 'markdown' ? '(Markdown)' : '(PDF)'}
            </div>
            <div className="flex-1 p-4 overflow-auto min-h-[300px]">
              <ReportPreview content={previewContent} format={format} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={exporting || selectedSections.length === 0}>
            {exporting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {exporting ? 'Exportando...' : 'Exportar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
