/**
 * MultiPlayer Screen Contract
 * 
 * ## Responsabilidade
 * Lista de quadros onde o usuario e membro mas nao criador:
 * - Lista de quadros compartilhados
 * - Botao "Entrar com Codigo" (dialog)
 * 
 * ## Navegacao
 * - Entrar com Codigo -> Dialog modal
 * - Clicar no quadro -> FinancialDashboardScreen
 * - Voltar -> MainMenuScreen
 * 
 * ## Componentes Reutilizados
 * - QuadroCard (components/views/)
 * - Button, Input, Dialog, Skeleton (components/ui/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/multi-player.tsx)
 * 
 * ## Estado Necessario
 * - quadros (fetch /api/quadros, filtrado por member)
 * - codeDialogOpen (estado local)
 * - joinCode (estado local)
 * 
 * ## Dependencias de API
 * - GET /api/quadros
 * - POST /api/quadros/join
 * 
 * ## Features
 * - [x] Listar quadros compartilhados
 * - [x] Entrar com codigo de convite
 * - [x] Navegar para o dashboard do quadro
 * 
 * ## Status: Concluida
 */

export interface MultiPlayerContract {
  // Estado
  quadros: Quadro[]
  loading: boolean
  codeDialogOpen: boolean
  joinCode: string
  
  // Acoes
  joinWithCode: (code: string) => Promise<void>
  selectQuadro: (id: string) => void
  navigate: (view: string) => void
}

export interface Quadro {
  id: string
  name: string
  description: string
  icon: string
  shareCode: string
  ownerId: string
  createdAt: string
  updatedAt: string
  owner: {
    id: string
    name: string
    avatar: string
  }
  members: QuadroMember[]
  _count: {
    transactions: number
  }
}

export interface QuadroMember {
  id: string
  profileId: string
  role: string
  profile: {
    id: string
    name: string
    avatar: string
  }
}
