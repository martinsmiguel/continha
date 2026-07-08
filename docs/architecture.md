---
title: System Architecture - Continha
type: memory
created: 2026-03-17
author: Miguel Martins
language: pt-br
last_updated: 2026-07-04
---

# Arquitetura do Sistema

Sistema de controle financeiro colaborativo desktop, com navegacao inspirada em launchers de aplicativos.

---

## Visao Geral

O Continha e uma aplicacao desktop: o frontend roda como Single Page Application (SPA) dentro do Tauri WebView. A comunicacao com o backend e feita via **Tauri IPC (message passing)** — o frontend chama `invoke('commandName', { ... })` que executa funcoes Rust expostas como `#[tauri::command]`.

O Rust e a camada unica de dados: `commands/` recebem as chamadas, delegam para `engine/` (regras de negocio) e `repositories/` (acesso SQLite via rusqlite). O banco e um arquivo `.planner` local.

```
+-------------------------------------------------------------------+
|                        Tauri Shell                                 |
|  +------------------------------+  +----------------------------+ |
|  |   Frontend (WebView)         |  |   Backend (Rust/Tauri)     | |
|  |                              |  |                             | |
|  |  React 18 + Vite 6          |  |  Commands                   | |
|  |  Tailwind 3 + Zustand 5     |--|  Engine (regras negocio)    | |
|  |  React Hook Form + Zod      |  |  Models (entidades)         | |
|  |                              |  |  Repositories (SQLite)      | |
|  +----------+-------------------+  +----------+-----------------+ |
|             | invoke()                      |                      |
|             v                                v                      |
|  +------------------------------+  +----------------------------+ |
|  |  Browser (dev)               |  |  SQLite (.planner)          | |
|  |  Tauri WebView (prod)        |  |  (via rusqlite)             | |
|  +------------------------------+  +----------------------------+ |
+-------------------------------------------------------------------+
```

### Principios Arquiteturais

1. **Core-First (G-A01):** Logica de negocio em Rust (`engine/`). O frontend chama commands; nunca o reverso.
2. **Offline-First (G-A02):** 100% offline. Dados em arquivo `.planner` local (SQLite). Nenhuma API externa.
3. **Clean Architecture:** Dependencias apontam para dentro (Models -> Engine -> Repositories -> Commands -> Frontend).
4. **IPC como Contrato:** Frontend se ajusta ao contrato dos Tauri Commands. Tipos compartilhados via `invoke()`.

---

## Stack Tecnologica

| Camada | Tecnologia | Versao | Proposito |
|--------|-----------|--------|-----------|
| Desktop Shell | Tauri | 2.x | Janela nativa, IPC, integracao com SO |
| UI Library | React | 18.x | Componentes |
| Build Tool | Vite | 6.x | Bundler, dev server, HMR |
| Estilizacao | Tailwind CSS | 3.x | Utilitario de estilos |
| State Management | Zustand | 5.x | Estado global client-side (navegacao, preferencias) |
| Forms | React Hook Form | 7.x | Gerenciamento de formularios |
| Validacao | Zod | 4.x | Schema validation na borda do frontend |
| Backend Linguagem | Rust | 2021 | Toda a logica de dados e negocio |
| Database Driver | rusqlite | 0.32 | Acesso SQLite nativo (com bundled + chrono) |
| Database | SQLite (.planner) | 3.x | Dados persistentes locais |

---

## Estrutura de Pastas

```
continha/
├── src/                              # Frontend (React + Vite)
│   ├── main.tsx                      # Entry point
│   ├── App.tsx                       # State machine view switcher
│   ├── global.css                    # Design tokens (CSS variables)
│   │
│   ├── contracts/                    # Contratos por tela (Principio #29)
│   │   ├── index.ts
│   │   ├── launcher-home.contract.ts
│   │   ├── profile-select.contract.ts
│   │   ├── main-menu.contract.ts
│   │   ├── single-player.contract.ts
│   │   ├── multi-player.contract.ts
│   │   ├── financial-dashboard.contract.ts
│   │   └── settings.contract.ts
│   │
│   ├── components/                   # Componentes React
│   │   ├── ui/                       # shadcn/ui components
│   │   └── ...                       # Componentes de dominio
│   │
│   ├── features/                     # Funcionalidades por dominio
│   │   ├── launcher/                 # Feature: Launcher
│   │   ├── profile/                  # Feature: Perfil
│   │   ├── quadro/                   # Feature: Quadro/Planner
│   │   ├── transaction/              # Feature: Transacoes
│   │   ├── dashboard/                # Feature: Dashboard
│   │   └── settings/                 # Feature: Configuracoes
│   │
│   ├── hooks/                        # Hooks customizados
│   ├── lib/                          # Utilitarios (helpers, types)
│   ├── store/ + stores/              # Zustand stores
│   ├── services/                     # Browser & Tauri service wrappers
│   └── themes/                       # Sistema de temas (Liquid Glass)
│
├── src-tauri/                        # Backend (Rust + Tauri)
│   ├── src/
│   │   ├── main.rs                   # Entry point desktop
│   │   ├── lib.rs                    # App state, init, re-exports
│   │   ├── commands/                 # Tauri Commands (interface frontend)
│   │   │   ├── mod.rs
│   │   │   ├── goal_cmds.rs
│   │   │   ├── member_cmds.rs
│   │   │   ├── planner_cmds.rs
│   │   │   └── transaction_cmds.rs
│   │   ├── engine/                   # Regras de negocio
│   │   ├── models/                   # Entidades de dominio
│   │   ├── repositories/             # Acesso a dados (SQLite)
│   │   └── mocks/                    # Dados mock para dev/testes
│   │
│   ├── Cargo.toml                    # Dependencias Rust
│   └── tauri.conf.json               # Configuracao Tauri
│
├── docs/                             # Documentacao
├── tests/                            # Testes (Vitest + Testing Library)
└── public/                           # Ativos estaticos
```

---

## Responsabilidade por Camada

### Frontend (src/)

| Camada | Responsabilidade | Regras |
|--------|-----------------|--------|
| `App.tsx` | State machine — renderiza a view ativa com base no estado do `useAppStore` | View switching via `currentView`. Nao contem regra de negocio |
| `contracts/` | Contrato de cada tela — estado, acoes, Tauri commands consumidos | Cada tela tem um `.contract.ts`. E a fonte da verdade para o que a tela faz (Principio #29) |
| `components/` | Componentes React (ui base e de dominio) | Ui components em `ui/` sao genericos. Components de dominio ficam em `features/` |
| `features/` | Modulos por dominio de negocio | Cada feature tem seus components, hooks e types. Nao duplicam logica |
| `hooks/` | Hooks compartilhados | Ex: `useCommandPalette`, `useTheme`, `useToast` |
| `store/` + `stores/` | Estado global (Zustand) | `useAppStore` (view, perfil, quadro), stores de dominio (transactions, goals, etc.) |
| `lib/` | Utilitarios, tipos, funcoes auxiliares | Nao contem regra de negocio (ex: `centsToBRL`, `transactionEngine` helper) |
| `services/` | Wrappers para Tauri invoke() e browser-storage | Abstraem a chamada IPC do componente |
| `themes/` | Sistema de temas Liquid Glass | Tokens de design, gerenciador de temas |

### Backend (src-tauri/)

| Camada | Responsabilidade | Regras |
|--------|-----------------|--------|
| `commands/` | Tauri Commands — interface entre frontend e Rust | Cada comando e uma funcao `#[tauri::command]`. Valida input e delega ao engine/repositories |
| `engine/` | Logica de negocio pura | Regras de negocio (calculo de liquidez, validacao de transacoes, goals). Nao conhece banco ou frontend |
| `models/` | Entidades de dominio | Structs Rust: `Planner`, `Member`, `Transaction`, `Goal`. Nao contem logica de infraestrutura |
| `repositories/` | Acesso a dados (SQLite) | Implementam traits definidas pelo dominio. Cada repositorio e dono da sua tabela (Principio #15) |

---

## Comunicacao Frontend x Backend

### Tauri Commands (Unico Canal)

O frontend chama funcoes Rust via `invoke('commandName', { ... })`. O Tauri IPC (message passing) serializa os argumentos como JSON e transmite via protocolo nativo do WebView (WRY) — sem HTTP, sem servidor interno.

```
Frontend (React)                  Backend (Rust)
     |                                |
     |  invoke('create_profile',     |
     |    { name, avatar })--------->|  commands/member_cmds.rs
     |                                |    +-- Valida input
     |                                |    +-- Chama engine (regras)
     |                                |    +-- Repository (rusqlite)
     |                                |    +-- Retorna Profile
     |<-- Result<Profile, Error>      |
     |                                |
     |  invoke('list_quadros',       |
     |    { profileId })------------>|  commands/planner_cmds.rs
     |                                |    +-- Valida input
     |                                |    +-- Chama engine
     |                                |    +-- Repository (rusqlite)
     |                                |    +-- Retorna Vec<Quadro>
     |<-- Result<Vec<Quadro>, Error>  |
```

---

## Fluxo de Dados (Exemplo: Criar Transacao)

```
1. Usuario preenche formulario em TransactionSheet (React)
2. React Hook Form valida com Zod schema
3. Componente chama funcao do servico Tauri (ex: services/tauri.ts)
4. Servico chama invoke('create_transaction', { ... })
5. Tauri IPC transmite para o Rust:
   a. commands/transaction_cmds.rs recebe a chamada
   b. Valida input com tipos Rust
   c. Chama engine (calcula impacto na liquidez)
   d. Repository (rusqlite) persiste no .planner
   e. Retorna Transaction
6. UI atualiza estado (Zustand ou refetch manual)
7. Se erro: Rust retorna CommandError tratado pelo frontend
```

---

## Contratos por Tela

Cada tela possui um contrato em `src/contracts/{tela}.contract.ts` que define:

- **Responsabilidade:** O que a tela faz
- **Navegacao:** Para onde navega e como
- **Componentes Reutilizados:** O que usa de compartilhado
- **Componentes Proprios:** O que e exclusivo da tela
- **Estado Necessario:** Quais dados precisa
- **Dependencias de API/Commands:** Quais Tauri commands consome
- **Features:** Lista de funcionalidades implementadas
- **Status:** Estado atual (CONCLUIDA / EM_PROGRESSO)

### Telas Atuais

| Tela | Contrato | Commands Consumidos |
|------|----------|---------------------|
| LauncherHome | `launcher-home.contract.ts` | `get_changelog`, `list_profiles` |
| ProfileSelect | `profile-select.contract.ts` | `create_member`, `list_members`, `update_member` |
| MainMenu | `main-menu.contract.ts` | --- |
| SinglePlayer | `single-player.contract.ts` | `list_planners`, `create_planner`, `delete_planner` |
| MultiPlayer | `multi-player.contract.ts` | `list_planners`, `invite_member`, `accept_invitation` |
| FinancialDashboard | `financial-dashboard.contract.ts` | `get_planner`, `list_transactions`, `create_transaction`, `list_goals`, `get_global_liquidity` |
| Settings | `settings.contract.ts` | `update_member`, `update_planner_metadata` |

---

## Telas (Navegacao)

```
LauncherHome
    |
    v
ProfileSelect
    |
    v
MainMenu
    |
    +--> SinglePlayer (Quadros do usuario)
    +--> MultiPlayer (Quadros compartilhados)
    +--> Settings
              |
              v
         FinancialDashboard
              +-- Aba: Transacoes
              +-- Aba: Metas (Goals)
              +-- Aba: Relatorios
              +-- Aba: Config. do Quadro
```

---

## Estado Global

O estado e gerenciado via Zustand, dividido em stores por dominio:

- **useAppStore:** Navegacao (view atual, perfil selecionado, quadro selecionado)
- **useProfileStore:** Dados do perfil logado
- **transaction-store, goal-store, planner-store:** Dados de dominio
- **avatar-store, quadro-meta-store:** Estados auxiliares

---

## Testes

```
tests/
+-- components/        # Testes de componentes (Vitest + Testing Library)
+-- e2e/               # Testes E2E (Playwright)
+-- integration/       # Testes de integracao
+-- unit/              # Testes unitarios (Vitest)
```

No backend Rust, os testes estao em `src-tauri/src/` (testes unitarios inline + mod `tests`).

---

## Comandos

```bash
# Desenvolvimento
npm run dev              # Vite dev server (port 1420)
npm run tauri dev        # Tauri dev (frontend + backend)

# Testes
npm run test             # Todos os testes
npx vitest run           # Unitarios / Componentes (Vitest)

# Build
npm run build            # Frontend build (Vite)
npm run tauri build      # Tauri build (producao)

# Database (rusqlite)
# O banco de dados e um arquivo .planner (SQLite) gerenciado pelo Rust via rusqlite.
# Schema gerenciado pelo codigo Rust (Database::run_migrations).
```

---

## Referencias

- [README.md](./README.md) --- Indice e fonte da verdade
- [ESPECIFICACAO.md](./ESPECIFICACAO.md) --- Especificacao funcional
- [ADR-011](./ADRS/011-nextjs-tauri-architecture.md) --- Decisao arquitetural completa (stack + dados)
- [ADR-001](./ADRS/001-transaction-schema-and-engine.md) --- Schema de transacoes e engine
- [ADR-002](./ADRS/002-valores-em-centavos.md) --- Valores monetarios como inteiros
- [ADR-005](./ADRS/005-liquid-glass-ui-design-system.md) --- Design System Liquid Glass
- [ADR-006](./ADRS/006-goals-system-architecture.md) --- Arquitetura de Metas

---

## Historico de Mudancas

| Data | Mudanca | Autor |
|------|---------|-------|
| 2026-07-04 | Stack corrigida: React 18 + Vite 6 + Tailwind 3; removido Next.js API Routes, TanStack Query, Prisma | Assistant |
| 2026-07-01 | Reescrita: Tauri Commands como camada primaria, API Routes como auxiliar | Assistant |
| 2026-06-30 | Reescrita inicial: arquitetura hibrida Next.js 16 + Tauri 2 + Rust | Assistant |
| 2026-03-17 | Criacao inicial | Miguel Martins |
