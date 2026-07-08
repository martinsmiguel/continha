/**
 * LauncherHome Screen Contract
 * 
 * ## Responsabilidade
 * Tela inicial do app, divide-se em:
 * - Esquerda: Titulo + Botao "ABRIR" (disabled sem perfil) + Seletor de perfil
 * - Direita: Card de Changelog
 * 
 * ## Navegacao
 * - Botao "ABRIR" -> MainMenuScreen (se perfil selecionado)
 * - Seletor de perfil -> ProfileSelectScreen
 * - Settings button -> SettingsScreen
 * 
 * ## Componentes Reutilizados
 * - ProfileAvatar (components/)
 * - NotificationBell (components/)
 * - ThemeToggle (components/)
 * - Button, Card, Badge, Skeleton (components/ui/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/launcher-home.tsx)
 * 
 * ## Estado Necessario
 * - selectedProfileId (do useAppStore)
 * - changelog (fetch /api/changelog)
 * 
 * ## Dependencias de API
 * - GET /api/changelog
 * - GET /api/profiles
 * 
 * ## Status: Concluida
 */

export interface LauncherHomeContract {
  // Estado
  selectedProfileId: string | null
  changelog: ChangelogItem[]
  loading: boolean
  
  // Acoes
  navigate: (view: string) => void
}

export interface ChangelogItem {
  version: string
  date: string
  title: string
  changes: string[]
}
