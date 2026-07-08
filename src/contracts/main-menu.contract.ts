/**
 * MainMenu Screen Contract
 * 
 * ## Responsabilidade
 * Menu principal com 4 opcoes:
 * - Meus Quadros (Single Player)
 * - Quadros Compartilhados (Multi Player)
 * - Configuracoes
 * - Sair (volta para Profile Select)
 * 
 * ## Navegacao
 * - Meus Quadros -> SinglePlayerScreen
 * - Quadros Compartilhados -> MultiPlayerScreen
 * - Configuracoes -> SettingsScreen
 * - Sair -> ProfileSelectScreen
 * 
 * ## Componentes Reutilizados
 * - ProfileAvatar (components/)
 * - NotificationBell (components/)
 * - Button, Card (components/ui/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/main-menu.tsx)
 * 
 * ## Estado Necessario
 * - selectedProfileId (do useAppStore)
 * - profileData (fetch /api/profiles)
 * 
 * ## Dependencias de API
 * - GET /api/profiles
 * 
 * ## Status: Concluida
 */

export interface MainMenuContract {
  // Estado
  selectedProfileId: string | null
  profileData: {
    name: string
    avatar: string
  } | null
  
  // Acoes
  navigate: (view: string) => void
}

export type MenuItemType = 'single-player' | 'multi-player' | 'settings' | 'profile-select'
