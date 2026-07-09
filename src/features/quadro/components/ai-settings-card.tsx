'use client'

import { useState, useCallback } from 'react'
import { Bot, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { getAiConfig, saveAiConfig, getProviderLabel, PROVIDERS } from '../utils/ai-config'
import type { AiProvider } from '../utils/ai-config'

interface DiscoveredModel {
  name: string
  size?: string
  parameter_size?: string
  quantization_level?: string
}

export function AiSettingsCard() {
  const [config, setConfig] = useState(getAiConfig)
  const [testing, setTesting] = useState(false)
  const [connectionResult, setConnectionResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [discoveredModels, setDiscoveredModels] = useState<DiscoveredModel[]>([])
  const [customModel, setCustomModel] = useState(false)

  const updateField = useCallback(<K extends keyof typeof config>(field: K, value: (typeof config)[K]) => {
    const updated = { ...config, [field]: value }
    setConfig(updated)
    saveAiConfig(updated)
  }, [config])

  const testConnection = useCallback(async () => {
    setTesting(true)
    setConnectionResult(null)
    setDiscoveredModels([])

    try {
      const res = await fetch(`${config.baseUrl}/api/tags`, { signal: AbortSignal.timeout(5000) })

      if (!res.ok) {
        setConnectionResult({ ok: false, message: `Erro HTTP ${res.status}` })
        toast.error(`Ollama retornou erro ${res.status}.`)
        setTesting(false)
        return
      }

      const data = await res.json()
      const models: DiscoveredModel[] = (data.models || []).map((m: any) => ({
        name: m.name,
        size: m.size ? `${(m.size / (1024 ** 3)).toFixed(1)}GB` : undefined,
        parameter_size: m.details?.parameter_size,
        quantization_level: m.details?.quantization_level,
      }))

      setDiscoveredModels(models)

      if (models.length === 0) {
        setConnectionResult({ ok: true, message: 'Conectado, mas nenhum modelo encontrado.' })
        toast.success('Ollama conectado. Nenhum modelo instalado.')
      } else {
        const modelNames = models.map((m) => m.name).join(', ')
        setConnectionResult({ ok: true, message: `${models.length} modelo(s) disponivel(is): ${modelNames}` })
        toast.success(`Conexao OK. ${models.length} modelo(s) encontrado(s).`)

        // Auto-select first model if none selected or current not in list
        const currentInList = models.some((m) => m.name === config.model)
        if (!currentInList) {
          updateField('model', models[0].name)
        }
      }
    } catch {
      setConnectionResult({ ok: false, message: 'Nao foi possivel conectar. Verifique se o Ollama esta rodando.' })
      toast.error('Falha na conexao. Ollama esta rodando?')
    }

    setTesting(false)
  }, [config.baseUrl, config.model, updateField])

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Bot className="w-4 h-4 text-[var(--palette-purple-500)]" />
          Inteligencia Artificial
        </CardTitle>
        <CardDescription>
          Configure o provedor de IA para gerar relatorios com texto narrativo
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Provedor</Label>
            <Select
              value={config.provider}
              onValueChange={(v) => {
                updateField('provider', v as AiProvider)
                setConnectionResult(null)
                setDiscoveredModels([])
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDERS.map((p) => (
                  <SelectItem key={p} value={p} disabled={p !== 'ollama'}>
                    {getProviderLabel(p)}
                    {p !== 'ollama' && ' (em breve)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">URL base</Label>
            <Input
              value={config.baseUrl}
              onChange={(e) => {
                updateField('baseUrl', e.target.value)
                setConnectionResult(null)
                setDiscoveredModels([])
              }}
              placeholder="http://localhost:11434"
            />
          </div>

          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={testConnection}
              disabled={testing || !config.baseUrl}
              className="gap-2"
            >
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {testing ? 'Testando...' : 'Testar Conexao'}
            </Button>

            {connectionResult && (
              <div className="flex items-start gap-2 mt-2 text-sm">
                {connectionResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--palette-emerald-500)] mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-[var(--palette-rose-500)] mt-0.5 shrink-0" />
                )}
                <span className={connectionResult.ok ? 'text-[var(--palette-emerald-600)]' : 'text-[var(--palette-rose-600)]'}>
                  {connectionResult.message}
                </span>
              </div>
            )}
          </div>

          {(discoveredModels.length > 0 || customModel) && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Modelo</Label>
              {!customModel ? (
                <Select
                  value={config.model}
                  onValueChange={(v) => {
                    if (v === '__custom__') {
                      setCustomModel(true)
                    } else {
                      updateField('model', v)
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {discoveredModels.map((m) => (
                      <SelectItem key={m.name} value={m.name}>
                        <span>
                          {m.name}
                          {m.parameter_size && <span className="text-muted-foreground ml-1">({m.parameter_size})</span>}
                        </span>
                      </SelectItem>
                    ))}
                    <SelectItem value="__custom__" className="text-muted-foreground border-t border-border mt-1 pt-1">
                      Outro (digitar manualmente)
                    </SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="space-y-2">
                  <Input
                    value={config.model}
                    onChange={(e) => updateField('model', e.target.value)}
                    placeholder="gemma3"
                  />
                  <button
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                    onClick={() => {
                      setCustomModel(false)
                      if (discoveredModels.length > 0) {
                        updateField('model', discoveredModels[0].name)
                      }
                    }}
                  >
                    Voltar para lista de modelos
                  </button>
                </div>
              )}
            </div>
          )}

          {!connectionResult && !testing && (
            <p className="text-xs text-muted-foreground">
              Clique em "Testar Conexao" para descobrir os modelos disponiveis.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
