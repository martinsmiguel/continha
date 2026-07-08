# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.3.0] - 2026-07-03

### Added

- **Title:** Navegacao estilo Launcher
- [User] Tela inicial com botao ABRIR central
- [User] Selecao de perfil com avatares tematicos
- [User] Menu principal com cards animados
- [User] Temas Dracula, Monokai e GitHub

## [1.2.0] - 2026-07-02

### Added

- **Title:** Integracao com backend Tauri
- [User] Conexao com banco de dados SQLite via Rust
- [User] CRUD de membros, transacoes e metas
- [User] Sistema de planners com compartilhamento

## [1.1.0] - 2026-07-01

### Added

- **Title:** UI Glassmorphism
- [User] Design tokens em OKLCH
- [User] Efeito glass nos cards e botoes
- [User] Animacoes com framer-motion

---

## [Unreleased]

### Added
- **ADR-010: Frontend Migration from Svelte to React** (2026-03-29)
  - Complete migration from SvelteKit 5 to React 18
  - New stack: React 18 + Vite + Zustand + shadcn/ui + Tailwind CSS
  - State management migrated from Svelte stores to Zustand
  - All pages migrated to React components
  - Design System preserved: Liquid Glass tokens via Tailwind CSS
  - Backend Rust maintained 100% unchanged
  - New pages: Transactions, NewTransaction, TransactionDetail, Members, Goals
  - CRUD features implemented for transactions, members, and goals
  - Animations and transitions added (fadeIn, slideUp, scaleIn)
  - Error boundaries and loading states implemented
  - Performance audit script created
  - Bundle size: 226.10 kB JS + 16.25 kB CSS (acceptable)
  - Build time: ~1.7s
  - All guardrails validated
  - Documentation updated (OVERVIEW.md, DEVELOPMENT.md)

- **ADR-009: Flexible Navigation Architecture - "Jornada Fluida"** (2026-03-24)
  - Nova arquitetura de navegacao com menu central (hub) e rotas desacopladas
  - Fluxo Netflix-style: welcome -> launcher (seletor de perfis) -> menu
  - App sempre inicia sem avatar selecionado (estado limpo)
  - Usuario deve escolher perfil a cada sessao (nao restaura automaticamente)
  - Tela de decisao pos-perfil (`/onboarding/decision`): escolher entre criar planner ou voltar ao menu
  - Wizard desacoplado (`/wizard/create`): permite criar perfil e planner com opcao de pular
  - Tela de convites (`/invite`): interface para aceitar convites de outros usuarios
  - Fluxo flexivel: usuario pode participar de planners sem criar um proprio
  - Botao "Pular por enquanto" no step 2 do wizard
  - Navegacao livre: nao ha mais bloqueios obrigatorios entre estados
  - Integracao com menu central: todas as telas podem voltar ao menu
  - Menu atualizado com nova opcao "Sair do Perfil" (logout)
  - Divisoria visual "Sessao" no menu separando funcionalidades de logout
  - Guards de navegacao atualizados para fluxo Netflix
  - Correcao bug navegacao: selecao de perfil agora navega corretamente para menu
  - AvatarSelector: alterado de div para button para garantir click funcional
  - Launcher: usa setTimeout para garantir atualizacao do store antes de navegar

- **Onboarding Flow and App State Guards** (2026-03-21)
  - **ADR-007: Onboarding Flow and App State Management**
  - App states: FIRST_LAUNCH, NEEDS_AVATAR, NEEDS_PLANNER, READY
  - Route guards enforce setup completion before dashboard access
  - Automatic redirects based on current state
  - Store: appState with guards (enforceAppState, getHomeRoute, etc.)
  - Pages:
    - /welcome: First-time welcome screen with app introduction
    - /onboarding/avatar: Create first avatar (step 1)
    - /onboarding/planner: Create first planner (step 2)
  - Onboarding progress indicator (1/2, 2/2)
  - Form validation and error handling
  - Auto-select created avatar and planner
  - Flow: welcome -> onboarding/avatar -> onboarding/planner -> dashboard

- **Avatar CRUD with Soft Delete** (2026-03-21)
  - Avatar interface: Added isArchived, archivedAt fields
  - Soft delete (archive) instead of hard delete
  - New methods:
    - archive(): Marks avatar as archived
    - restore(): Unarchives an avatar
    - hardDelete(): Permanently deletes (admin only)
  - Derived stores:
    - activeAvatars: Non-archived avatars only
    - archivedAvatars: Archived avatars only
  - avatarsCount: Total count (all avatars)

- **Navigation Flow: Avatar -> Planner Selection** (2026-03-21)
  - Types: Avatar, Planner, PlannerPreview, AppSession, AppState
  - Stores: avatarStore, plannerStore with localStorage persistence
  - Components:
    - AvatarSelector: Grid selection with create/edit/delete/archive
    - PlannerCard: Save file card with data preview
    - SidebarNavigation: Collapsible sidebar navigation
  - Pages:
    - /launcher: Avatar selection screen (shows active avatars)
    - /planner-select: Planner selection screen
  - Flow: launcher -> planner-select -> dashboard (current)

- **ADR-005 Update: Liquid Glass Material System** (2026-03-21)
  - Material system with 5 glass depth levels (ultraThin to ultraThick)
  - Depth shadow system (depth1-3) for visual hierarchy
  - New border radius tokens: xl (24px), 2xl (32px)
  - Expanded component documentation for navigation flow

- Initial Tauri 2.0 + SvelteKit project structure
- Documentation system with GUARDRAILS, ADRs, and templates
- Validation scripts in dev-tools/scripts/
- Initial SQLite database configuration (prepared)
- **ADR-001: Transaction Schema and Engine Architecture**
- Rust data models: Transaction, Member, enums (TransactionType, TransactionStatus, PaymentMethod)
- Transaction Engine: Validator, Processor, Liquidity Calculator
- Repositories: Database, MemberRepository, TransactionRepository
- Tauri commands for members and transactions
- SQLite migrations with members and transactions tables
- Global and per-member liquidity calculation system
- **ADR-005: Liquid Glass UI Design System**
- Design tokens: colors, typography, spacing, effects
- Base components: GlassCard, GlassButton, GlassInput
- Domain components: BalanceCard, TransactionItem, MemberAvatar
- Global CSS with dark theme and glassmorphism effects
- Dashboard home page with sample data
- Inter and JetBrains Mono font integration
- **Transaction CRUD UI**
- Svelte stores for transactions and members state management
- TransactionForm component with validation
- Transaction list page with filters
- Transaction creation page (/transactions/new)
- Transaction edit page (/transactions/[id])
- Real data integration with backend commands
- **ADR-006: Goals System (Sinking Funds)**
- Goal and GoalContribution Rust models
- Goal and GoalContribution repositories with CRUD
- Goal Tauri commands: create, update, delete, list, cancel
- Contribution commands: create, list
- GoalCalculator with progress tracking and projections
- Goal stores for frontend state management
- Goal tables migration (goals, goal_contributions)

### Configured
- Rust + Node.js development environment
- Hot reload for frontend and backend
- Multi-platform build (Windows, macOS, Linux)
- SvelteKit layout with dark theme
- Global styles with CSS variables

### AI Collaboration
- **Model:** Kimi K2.5 (Moonshot AI / Nvidia)
- **Date:** 2026-03-20
- **Mode:** Pair Programming
- **Context:** Implementation Phase 2 - Goals System
- **Scope:** ADR-006, Goal Model, Repository, Commands, Stores
- **Iterations:** Multi-phase implementation with guardrails validation
- **Phase 1 Status:** COMPLETED
- **Phase 2 Status:** IN PROGRESS (Goals System - Backend Complete)

---

## [0.1.0] - 2026-03-17

### Added
- Initial project setup
- Tauri 2.0 base structure
- SvelteKit with TypeScript configuration
