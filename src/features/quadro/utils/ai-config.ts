export type AiProvider = 'ollama' | 'openai' | 'anthropic'

export interface AiConfig {
  provider: AiProvider
  baseUrl: string
  model: string
  apiKey?: string
}

const STORAGE_KEY = 'continha-ai-config'

const DEFAULT_CONFIG: AiConfig = {
  provider: 'ollama',
  baseUrl: 'http://localhost:11434',
  model: 'gemma3',
}

const PROVIDER_LABELS: Record<AiProvider, string> = {
  ollama: 'Ollama (local)',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
}

export function getAiConfig(): AiConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) }
  } catch { /* ignore */ }
  return DEFAULT_CONFIG
}

export function saveAiConfig(config: Partial<AiConfig>): AiConfig {
  const current = getAiConfig()
  const updated = { ...current, ...config }
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch { /* ignore */ }
  }
  return updated
}

export function getProviderLabel(provider: AiProvider): string {
  return PROVIDER_LABELS[provider]
}

export const PROVIDERS: AiProvider[] = ['ollama', 'openai', 'anthropic']
