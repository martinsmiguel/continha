/**
 * Contracts Index
 * 
 * Exporta todos os contratos de telas do sistema.
 * Cada contrato define:
 * - Responsabilidade da tela
 * - Navegacao
 * - Componentes reutilizados e proprios
 * - Estado necessario
 * - Dependencias de API
 * - Features implementadas
 * - Status
 */

export type { LauncherHomeContract, ChangelogItem } from './launcher-home.contract'
export type { ProfileSelectContract, Profile } from './profile-select.contract'
export type { MainMenuContract, MenuItemType } from './main-menu.contract'
export type { SinglePlayerContract, Quadro, QuadroMember, CreateQuadroData } from './single-player.contract'
export type { MultiPlayerContract } from './multi-player.contract'
export type { FinancialDashboardContract, Transaction, CreateTransactionData, UpdateTransactionData, DashboardTab } from './financial-dashboard.contract'
export type { SettingsContract } from './settings.contract'
