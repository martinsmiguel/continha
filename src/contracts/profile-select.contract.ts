/**
 * ProfileSelect Screen Contract
 * 
 * ## Responsabilidade
 * Selecao e criacao de perfis:
 * - Grid de cards com avatares dos perfis existentes
 * - Botao para criar novo perfil
 * - Dialog para formulario de criacao (nome + avatar)
 * 
 * ## Navegacao
 * - Selecionar perfil -> LauncherHome (com perfil ativo)
 * - Criar perfil -> Dialog modal
 * 
 * ## Componentes Reutilizados
 * - ProfileAvatar (components/)
 * - Button, Card, Input, Dialog, Skeleton (components/ui/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/profile-select.tsx)
 * 
 * ## Estado Necessario
 * - profiles (fetch /api/profiles)
 * - dialogOpen (estado local)
 * - newAvatar (estado local)
 * 
 * ## Dependencias de API
 * - GET /api/profiles
 * - POST /api/profiles
 * - POST /api/seed
 * 
 * ## Status: Concluida
 */

export interface ProfileSelectContract {
  // Estado
  profiles: Profile[]
  loading: boolean
  dialogOpen: boolean
  newAvatar: string
  
  // Acoes
  selectProfile: (id: string) => void
  createProfile: (name: string, avatar: string) => Promise<void>
  navigate: (view: string) => void
}

export interface Profile {
  id: string
  name: string
  avatar: string
  createdAt: string
}
