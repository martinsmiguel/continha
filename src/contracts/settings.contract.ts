/**
 * Settings Screen Contract
 * 
 * ## Responsabilidade
 * Configuracoes do perfil e aparencia:
 * - Aba Perfil: dados do usuario, botao excluir perfil
 * - Aba Apariencia: selecao de tema (Claro/Escuro/Sistema)
 * 
 * ## Navegacao
 * - Voltar -> MainMenuScreen ou SinglePlayerScreen
 * 
 * ## Componentes Reutilizados
 * - ProfileAvatar (components/)
 * - ThemePreview (components/ui/)
 * - Button, Card, Badge, Skeleton, Tabs, AlertDialog (components/ui/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/settings.tsx)
 * 
 * ## Estado Necessario
 * - profileData (fetch /api/profiles)
 * - activeTab (estado local)
 * - theme (estado local)
 * 
 * ## Dependencias de API
 * - GET /api/profiles
 * - DELETE /api/profiles?id={id}
 * 
 * ## Features
 * - [x] Visualizar dados do perfil
 * - [x] Excluir perfil (com confirmacao)
 * - [x] Selecionar tema (Claro/Escuro/Sistema)
 * - [x] Preview do tema
 * - [x] Informações do app (versao, techs)
 * 
 * ## Status: Concluida
 */

export interface SettingsContract {
  // Estado
  profileData: Profile | null
  loading: boolean
  activeTab: 'profile' | 'appearance'
  theme: 'light' | 'dark' | 'system'
  
  // Acoes
  deleteProfile: () => Promise<void>
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  navigate: (view: string) => void
}

export interface Profile {
  id: string
  name: string
  avatar: string
  createdAt: string
}
