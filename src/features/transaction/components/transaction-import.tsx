'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useTransactionStore } from '@/stores/transaction-store'
import Papa from 'papaparse'

interface TransactionImportProps {
  profileId: string
  onSuccess?: () => void
  onCancel?: () => void
}

interface ImportResult {
  success: boolean
  total: number
  imported: number
  failed: number
  errors: string[]
}

export function TransactionImport({ profileId, onSuccess, onCancel }: TransactionImportProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<any[] | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [importProgress, setImportProgress] = useState(0)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const createTxn = useTransactionStore((s) => s.create)

/**
 * Parse valor monetário - O CSV já vem em CENTAVOS (int)
 * Apenas converte para número e remove sinal negativo
 */
const parseValue = (value: string | number | undefined): number => {
  if (value === undefined || value === null || value === '') return 0
  const str = String(value).trim()
  if (!str || str === '-') return 0

  // O CSV já está em centavos, apenas converte para número absoluto
  const num = Math.abs(parseInt(str, 10))
  return isNaN(num) ? 0 : num
}

  /**
   * Verifica se o valor original era negativo
   */
  const isNegativeValue = (value: string | number | undefined): boolean => {
    if (!value) return false
    return String(value).trim().startsWith('-')
  }

  /**
   * Mapeia atividade para tipo do app
   */
  const mapActivityToType = (atividade: string | undefined, valorNegativo: boolean): string => {
    if (!atividade) return valorNegativo ? 'expense' : 'income'

    const lower = atividade.toLowerCase().trim()

    if (lower === 'receita') return 'income'
    if (lower === 'despesa') return 'expense'
    if (lower === 'entrada') return 'transfer'
    if (lower === 'emprestimo') return 'transfer'
    if (lower === 'investimento') return 'income'

    // Fallback: se valor é negativo, é despesa
    return valorNegativo ? 'expense' : 'income'
  }

  /**
   * Extrai descrição da transação
   */
  const getDescription = (row: any): string => {
    // Prioriza descrição, depois fornecedor
    const desc = row.descricao || row.descricao
    const forn = row.fornecedor || row.fornecedor

    const result = String(desc || forn || '').trim()
    return result || 'Transação importada'
  }

  /**
   * Extrai data
   */
  const getDate = (row: any): string => {
    const date = row.data_pagamento || row.data_pagamento ||
                 row.data_emissao || row.data_emissao
    if (date) return String(date).split('T')[0]
    return new Date().toISOString().split('T')[0]
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile?.name.endsWith('.csv')) {
      processFile(droppedFile)
    } else {
      toast.error('Por favor, envie um arquivo CSV')
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      processFile(selectedFile)
    }
  }, [])

  const processFile = (file: File) => {
    setFile(file)
    setImportResult(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (results) => {
        if (results.data && Array.isArray(results.data)) {
          // Filtra linhas vazias e pega primeiras 5 para preview
          const rows = results.data.filter((row: any) => {
            return row.descricao || row.descricao ||
                   row.fornecedor || row.fornecedor ||
                   row.valor_total || row.valor_pago
          }).slice(0, 5)

          setPreviewData(rows)
        }
      },
      error: (error) => {
        toast.error(`Erro ao ler arquivo: ${error.message}`)
        setFile(null)
      }
    })
  }

  const handleImport = async () => {
    if (!file) return

    setIsImporting(true)
    setImportProgress(0)

    try {
      const results = await new Promise<ImportResult>((resolve) => {
        const parsedRows: any[] = []

        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          encoding: 'UTF-8',
          step: (row) => {
            if (row.data && Object.keys(row.data).length > 0) {
              const data = row.data as any
              // Só adiciona se tiver dados relevantes
              if (data.descricao || data.descricao ||
                  data.fornecedor || data.fornecedor ||
                  data.valor_total || data.valor_pago) {
                parsedRows.push(data)
              }
            }
          },
          complete: async () => {
            const errors: string[] = []
            let imported = 0
            let failed = 0
            const total = parsedRows.length

            for (let i = 0; i < parsedRows.length; i++) {
              const row = parsedRows[i]
              setImportProgress(Math.round(((i + 1) / total) * 100))

              // Extrai e valida valor
              const valorPago = row.valor_pago || row.valor_pago
              const valorTotal = row.valor_total || row.valor_total
              const valorRaw = valorPago || valorTotal

              const amount = parseValue(valorRaw)
              if (amount === 0) {
                failed++
                errors.push(`Linha ${i + 2}: Valor inválido ou zero`)
                continue
              }

              // Determina tipo baseado no valor negativo e atividade
              const isValorNegativo = isNegativeValue(valorRaw)
              const atividade = row.atividade || row.atividade
              const tipo = mapActivityToType(atividade, isValorNegativo)

              try {
                const parsedPayerId = Number(row.participante_responsavel || profileId)
                if (!Number.isFinite(parsedPayerId)) {
                  failed++
                  errors.push(`Linha ${i + 2}: Pagador inválido`)
                  continue
                }
                const result = await createTxn({
                  description: getDescription(row),
                  amountCents: amount,
                  transactionType: tipo as 'income' | 'expense' | 'transfer',
                  payerId: parsedPayerId,
                  transactionDate: getDate(row),
                  createdByMemberId: profileId ? Number(profileId) : null,
                  paymentMethod: (row.forma_pagamento || undefined) as any,
                  notes: (row.observacoes || undefined),
                })

                if (result) {
                  imported++
                } else {
                  failed++
                  errors.push(`Linha ${i + 2}: Falha ao criar transação`)
                }
              } catch (err) {
                failed++
                errors.push(`Linha ${i + 2}: Erro ao importar`)
              }
            }

            resolve({
              success: imported > 0,
              total,
              imported,
              failed,
              errors: errors.slice(0, 10),
            })
          },
          error: (error) => {
            resolve({
              success: false,
              total: 0,
              imported: 0,
              failed: 0,
              errors: [error.message],
            })
          }
        })
      })

      setImportResult(results)

      if (results.success) {
        toast.success(`${results.imported} de ${results.total} transações importadas!`)
      } else {
        toast.error('Importação concluída com erros')
      }
    } catch {
      toast.error('Erro durante a importação')
    } finally {
      setIsImporting(false)
    }
  }

  const clearFile = () => {
    setFile(null)
    setPreviewData(null)
    setImportResult(null)
    setImportProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatCurrency = (value: string | number | undefined): string => {
    const num = parseValue(value) / 100
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(num)
  }

  const getTypeLabel = (type: string): string => {
    switch (type) {
      case 'income': return 'Receita'
      case 'expense': return 'Despesa'
      case 'transfer': return 'Transferência'
      default: return type
    }
  }

  const getTypeBadgeColor = (row: any): string => {
    const valorRaw = row.valor_pago || row.valor_total
    const isValorNegativo = isNegativeValue(valorRaw)
    const atividade = row.atividade || row.atividade
    const tipo = mapActivityToType(atividade, isValorNegativo)

    switch (tipo) {
      case 'income': return 'bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-600)] border-[var(--palette-emerald-500)]/20'
      case 'expense': return 'bg-[var(--palette-rose-500)]/10 text-[var(--palette-rose-600)] border-[var(--palette-rose-500)]/20'
      case 'transfer': return 'bg-[var(--palette-sky-500)]/10 text-[var(--palette-sky-600)] border-[var(--palette-sky-500)]/20'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card
              className={cn(
                'border-2 border-dashed transition-colors cursor-pointer',
                isDragging
                  ? 'border-[var(--palette-emerald-500)] bg-[var(--palette-emerald-500)]/5'
                  : 'border-border hover:border-muted-foreground/50'
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-[var(--palette-emerald-500)]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Arraste seu arquivo CSV</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  ou clique para selecionar o arquivo
                </p>
                <p className="text-xs text-muted-foreground">
                  Formatos suportados: .csv (máx. 5MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--palette-emerald-500)]/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-[var(--palette-emerald-500)]" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{file.name}</CardTitle>
                      <CardDescription className="text-xs">
                        {(file.size / 1024).toFixed(1)} KB
                      </CardDescription>
                    </div>
                  </div>
                  {!isImporting && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={clearFile}
                      className="shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Preview Table */}
                {previewData && !isImporting && !importResult && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">Pré-visualização (primeiras 5 linhas)</h4>
                      <Badge variant="secondary" className="text-xs">
                        {previewData.length} linhas
                      </Badge>
                    </div>
                    <div className="rounded-lg border overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium">Data</th>
                            <th className="px-3 py-2 text-left text-xs font-medium">Descrição</th>
                            <th className="px-3 py-2 text-right text-xs font-medium">Valor</th>
                            <th className="px-3 py-2 text-left text-xs font-medium">Tipo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {previewData.map((row, i) => (
                            <tr key={i} className="hover:bg-muted/30">
                              <td className="px-3 py-2 text-xs">
                                {getDate(row)}
                              </td>
                              <td className="px-3 py-2 text-xs truncate max-w-[150px]">
                                {getDescription(row)}
                              </td>
                              <td className="px-3 py-2 text-xs text-right font-medium">
                                {formatCurrency(row.valor_pago || row.valor_pago || row.valor_total || row.valor_total)}
                              </td>
                              <td className="px-3 py-2 text-xs">
                                <Badge variant="outline" className={cn('text-[10px]', getTypeBadgeColor(row))}>
                                  {getTypeLabel(mapActivityToType(row.atividade || row.atividade, isNegativeValue(row.valor_pago || row.valor_total)))}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Import Progress */}
                {isImporting && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--palette-emerald-500)]" />
                      <span>Importando transações...</span>
                    </div>
                    <Progress value={importProgress} className="h-2" />
                    <p className="text-xs text-muted-foreground text-center">
                      {importProgress}% concluído
                    </p>
                  </div>
                )}

                {/* Import Result */}
                {importResult && (
                  <div className={cn(
                    'rounded-lg p-4 space-y-3',
                    importResult.imported > 0
                      ? 'bg-[var(--palette-emerald-500)]/10 border border-[var(--palette-emerald-500)]/20'
                      : 'bg-[var(--palette-rose-500)]/10 border border-[var(--palette-rose-500)]/20'
                  )}>
                    <div className="flex items-center gap-3">
                      {importResult.imported > 0 ? (
                        <CheckCircle2 className="w-5 h-5 text-[var(--palette-emerald-500)]" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-[var(--palette-rose-500)]" />
                      )}
                      <div>
                        <p className="font-medium text-sm">
                          {importResult.imported > 0
                            ? 'Importação concluída'
                            : 'Importação falhou'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {importResult.imported} importadas • {importResult.failed} falhas • {importResult.total} total
                        </p>
                      </div>
                    </div>
                    {importResult.errors.length > 0 && (
                      <div className="text-xs text-[var(--palette-rose-600)] space-y-1 max-h-32 overflow-y-auto">
                        {importResult.errors.map((error, i) => (
                          <p key={i}>{error}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                {!isImporting && !importResult && (
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={onCancel}
                    >
                      Cancelar
                    </Button>
                    <Button
                      className="flex-1 bg-[var(--palette-emerald-500)] hover:bg-[var(--palette-emerald-600)]"
                      onClick={handleImport}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Importar
                    </Button>
                  </div>
                )}

                {importResult && importResult.imported > 0 && (
                  <Button
                    className="w-full bg-[var(--palette-emerald-500)] hover:bg-[var(--palette-emerald-600)]"
                    onClick={onSuccess}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Ver Transações Importadas
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions Card */}
      <Card className="bg-muted/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Formato esperado do CSV</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <p>O arquivo deve seguir o contrato de interface:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>descricao</strong> - Descrição do item</li>
            <li><strong>fornecedor</strong> - Nome do estabelecimento</li>
            <li><strong>valor_pago</strong> ou <strong>valor_total</strong> - Valor (negativo para despesas)</li>
            <li><strong>atividade</strong> - despesa, receita, entrada</li>
            <li><strong>categoria</strong> - Categoria</li>
            <li><strong>data_pagamento</strong> - Data (YYYY-MM-DD)</li>
            <li><strong>status</strong> - pago, pendente, atrasado</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
