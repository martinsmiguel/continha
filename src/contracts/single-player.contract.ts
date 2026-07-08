/**
 * SinglePlayer Screen Contract
 * 
 * ## Responsabilidade
 * Lista de quadros financeiros que o usuario criou:
 * - Grid de cards de quadros
 * - Botao "Criar Quadro" (abre dialog)
 * - Botao "Importar" (JSON)
 * - Selecionar, compartilhar ou excluir quadros
 * 
 * ## Navegacao
 * - Criar Quadro -> Dialog modal
 * - Entrar no Quadro -> FinancialDashboardScreen
 * - Voltar -> MainMenuScreen
 * 
 * ## Componentes Reutilizados
 * - QuadroCard (components/views/)
 * - Button, Skeleton (components/ui/)
 * - CreateQuadroDialog (components/views/)
 * 
 * ## Componentes Proprios
 * - Nenhum (tela contida em views/single-player.tsx)
 * 
 * ## Estado Necessario
 * - quadros (fetch /api/quadros?profileId=...)
 * - selectedQuadroId (estado local)
 * 
 * ## Dependencias de API
 * - GET /api/quadros?profileId={id}
 * - POST /api/quadros
 * - POST /api/quadros/import
 * 
 * ## Features
 * - [x] Listar quadros do usuario
 * - [x] Criar novo quadro
 * - [x] Importar quadro (JSON)
 * - [x] Selecionar quadro
 * - [x] Compartilhar quadro
 * - [x] Excluir quadro
 * - [x] Entrar no quadro (dashboard)
 * 
 * ## Status: Concluida
 */

export interface SinglePlayerContract {
  // Estado
  quadros: Quadro[]
  loading: boolean
  selectedQuadroId: string | null
  
  // Acoes
  selectQuadro: (id: string) => void
  createQuadro: (data: CreateQuadroData) => Promise<void>
  importQuadro: (data: any) => Promise<void>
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

export interface CreateQuadroData {
  name: string
  description: string
  icon: string
  ownerId: string
}
