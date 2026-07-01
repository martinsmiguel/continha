---
title: Arquitetura do Sistema - Continha
type: architecture
created: 2026-03-17
author: Miguel Martins
language: pt
last_updated: 2026-07-01
---

# Arquitetura do Sistema

Sistema de controle financeiro colaborativo desktop, inspirado na simplicidade e navegacao do Minecraft.

---

## Visao Geral

O Continha e uma aplicacao desktop **hibrida**: o frontend roda como Single Page Application (SPA) dentro do Tauri WebView. A comunicacao com o backend e feita via **Tauri IPC (message passing)** — o frontend chama `invoke('commandName', { ... })` que executa funcoes Rust expostas como `#[tauri::command]`.

O Rust e a camada unica de dados: `commands/` recebem as chamadas, delegam para `engine/` (regras de negocio) e `repositories/` (acesso SQLite via rusqlite). O banco e um arquivo `.planner` local.

**Next.js API Routes** sao mantidas apenas para operacoes auxiliares (seed de dados, relatorios, integracao com LLM local) — nao sao o caminho principal de dados.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Tauri Shell                              │
│  ┌──────────────────────────────┐  ┌──────────────────────────┐ │
│  │   Frontend (WebView)         │  │   Backend (Rust/Tauri)   │ │
│  │                              │  │                           │ │
│  │  Next.js 16 App Router       │  │  Commands (primario)      │ │
│  │  React 19 + Tailwind 4       │──│  Engine (regras negocio)  │ │
│  │  Zustand 5 (state)           │  │  Models (entidades)       │ │
│  │  TanStack Query (cache)      │  │  Repositories (SQLite)    │ │
│  │  react-hook-form + Zod       │  │                           │ │
│  └──────────┬───────────────────┘  └──────────┬───────────────┘ │
│             │ invoke()                         │                │
│             ▼                                  ▼                │
│  ┌──────────────────────────────┐  ┌──────────────────────────┐ │
│  │  Next.js API Routes          │  │  SQLite (.planner)        │ │
│  │  (auxiliar: seed, reports)   │  │  (via rusqlite)           │ │
│  └──────────────────────────────┘  └──────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Principios Arquiteturais

1. **Core-First (G-A01):** Logica de negocio em Rust (`engine/`). O frontend chama commands; nunca o reverso.
2. **Offline-First (G-A02):** 100% offline. Dados em arquivo `.planner` local (SQLite). Nenhuma API externa.
3. **Clean Architecture:** Dependencias apontam para dentro (Models ← Engine ← Repositories ← Commands ← Frontend).
4. **IPC como Contrato:** Frontend se ajusta ao contrato dos Tauri Commands. Tipos compartilhados via `invoke()`.

---

## Stack Tecnologica

| Camada | Tecnologia | Versao | Proposito |
|--------|-----------|--------|-----------|
| Desktop Shell | Tauri | 2.x | Janela nativa, IPC, integracao com SO |
| Frontend Framework | Next.js (App Router) | 16.x | Roteamento SPA, layouts |
| UI Library | React | 19.x | Componentes |
| Estilizacao | Tailwind CSS | 4.x | Utilitario de estilos |
| State Management | Zustand | 5.x | Estado global client-side (navegacao, preferencias) |
| Server State | TanStack Query | 5.x | Cache e sincronizacao de dados via invoke() |
| Forms | React Hook Form | 7.x | Gerenciamento de formularios |
| Validacao | Zod | 4.x | Schema validation na borda do frontend |
| Backend Linguagem | Rust | 2021 | Toda a logica de dados e negocio |
| Database Driver | rusqlite | 0.32 | Acesso SQLite nativo (com bundled + chrono) |
| Database | SQLite (.planner) | 3.x | Dados persistentes locais |

---

## Estrutura de Pastas

```
continha/
├── src/                              # Frontend (Next.js)
│   ├── app/                          # App Router
│   │   ├── api/                      # API Routes (auxiliar: seed, reports, LLM)
│   │   │   ├── changelog/
│   │   │   ├── notifications/
│   │   │   ├── ollama/
│   │   │   ├── profiles/
│   │   │   ├── quadros/
│   │   │   ├── reports/
│   │   │   ├── seed/
│   │   │   └── route.ts
│   │   ├── [id]/                     # Rota dinamica
│   │   ├── globals.css
│   │   ├── layout.tsx                # Layout root
│   │   └── page.tsx                  # Entry point / roteador de views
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
│   │   ├── ui/                       # Componentes base (shadcn)
│   │   ├── views/                    # Telas completas
│   │   ├── dashboard/                # Componentes do dashboard
│   │   └── ...
│   │
│   ├── features/                     # Funcionalidades por dominio
│   │   ├── profile/                  # Feature: Perfil
│   │   ├── quadro/                   # Feature: Quadro/Planner
│   │   ├── transactions/             # Feature: Transacoes
│   │   └── dashboard/                # Feature: Dashboard
│   │
│   ├── hooks/                        # Hooks customizados
│   ├── lib/                          # Utilitarios (helpers, types)
│   ├── store/                        # Zustand stores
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
└── prisma/                           # Schema Prisma (transicao — sera removido)
```

---

## Responsabilidade por Camada

### Frontend (src/)

| Camada | Responsabilidade | Regras |
|--------|-----------------|--------|
| `app/` | Roteamento, layouts, API Routes | App Router do Next.js. API Routes sao auxiliares (seed, reports, LLM). A interface principal de dados sao os Tauri Commands. Nao contem regra de negocio do dominio |
| `contracts/` | Contrato de cada tela — estado, acoes, endpoints da API consumidos | Cada tela tem um `.contract.ts`. E a fonte da verdade para o que a tela faz (Principio #29) |
| `components/` | Componentes React (ui base e de dominio) | Ui components em `ui/` sao genericos. Components de dominio ficam em `features/` |
| `features/` | Modulos por dominio de negocio | Cada feature tem seus components, hooks e types. Nao duplicam logica |
| `hooks/` | Hooks compartilhados | Ex: `useCommandPalette`, `useTheme`, `useToast` |
| `store/` | Estado global (Zustand) | `useAppStore` (view, perfil, quadro), `useProfileStore` (dados do usuario) |
| `lib/` | Utilitarios, tipos, funcoes auxiliares | Nao contem regra de negocio (ex: `centsToBRL`, `transactionEngine` helper) |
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

### Tauri Commands (Primario)

O frontend chama funcoes Rust via `invoke('commandName', { ... })`. O Tauri IPC (message passing) serializa os argumentos como JSON e transmite via protocolo nativo do WebView (WRY) — sem HTTP, sem servidor interno.

```
Frontend (React)                  Backend (Rust)
     │                                │
     │  invoke('create_profile',     │
     │    { name, avatar })─────────►│  commands/member_cmds.rs
     │                                │    ├── Valida input
     │                                │    ├── Chama engine (regras)
     │                                │    ├── Repository (rusqlite)
     │                                │    └── Retorna Profile
     │◄── Result<Profile, Error>      │
     │                                │
     │  invoke('list_quadros',       │
     │    { profileId })────────────►│  commands/planner_cmds.rs
     │                                │    ├── Valida input
     │                                │    ├── Chama engine
     │                                │    ├── Repository (rusqlite)
     │                                │    └── Retorna Vec<Quadro>
     │◄── Result<Vec<Quadro>, Error>  │
```

### API Routes (Auxiliar)

Rotas Next.js (`src/app/api/`) sao mantidas apenas para operacoes auxiliares que nao fazem parte do dominio principal:

| Rota | Proposito |
|------|-----------|
| `POST /api/seed` | Popular dados de teste |
| `GET /api/reports` | Relatorios e exportacoes |
| `POST /api/ollama` | Integracao com LLM local |
| `GET /api/changelog` | Changelog do app |

---

## Fluxo de Dados (Exemplo: Criar Transacao)

```
1. Usuario preenche formulario em TransactionSheet (React)
2. React Hook Form valida com Zod schema
3. Componente chama hook personalizado (ex: useCreateTransaction)
4. Hook usa TanStack Query: useMutation({ mutationFn: () => invoke('create_transaction', { ... }) })
5. Tauri IPC transmite para o Rust:
   a. commands/transaction_cmds.rs recebe a chamada
   b. Valida input com tipos Rust
   c. Chama engine (calcula impacto na liquidez)
   d. Repository (rusqlite) persiste no .planner
   e. Retorna Transaction
6. TanStack Query atualiza cache automaticamente
7. UI re-renderiza com novo estado
8. Se erro: Rust retorna CommandError tratado pelo TanStack Query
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
| MainMenu | `main-menu.contract.ts` | — |
| SinglePlayer | `single-player.contract.ts` | `list_planners`, `create_planner`, `delete_planner` |
| MultiPlayer | `multi-player.contract.ts` | `list_planners`, `invite_member`, `accept_invitation` |
| FinancialDashboard | `financial-dashboard.contract.ts` | `get_planner`, `list_transactions`, `create_transaction`, `list_goals`, `get_global_liquidity` |
| Settings | `settings.contract.ts` | `update_member`, `update_planner_metadata` |

---

## Telas (Navegacao)

```
LauncherHome
    │
    ▼
ProfileSelect
    │
    ▼
MainMenu
    │
    ├──► SinglePlayer (Quadros do usuario)
    ├──► MultiPlayer (Quadros compartilhados)
    └──► Settings
              │
              ▼
         FinancialDashboard
              ├── Aba: Transacoes
              ├── Aba: Metas (Goals)
              ├── Aba: Relatorios
              └── Aba: Config. do Quadro
```

---

## Estado Global

O estado e dividido em duas categorias:

**Estado client-side (Zustand):**
- **useAppStore:** Navegacao (view atual, perfil selecionado, quadro selecionado)
- **useProfileStore:** Dados do perfil logado

**Estado server-side (TanStack Query):**
Dados de dominio (planners, transactions, goals, members) sao gerenciados via TanStack Query, que faz cache dos resultados de `invoke()` e oferece refetch, stale-while-revalidate, e loading states.

---

## Testes

```
tests/
├── components/        # Testes de componentes (Vitest + Testing Library)
├── e2e/              # Testes E2E (Cypress)
├── integration/       # Testes de integracao
└── unit/             # Testes unitarios (Vitest)
```

No backend Rust, os testes estao em `src-tauri/src/` (testes unitarios inline + mod `tests`).

---

## Comandos

```bash
# Desenvolvimento
npm run dev              # Next.js dev server (port 3001)
npm run tauri:dev        # Tauri dev (frontend + backend)

# Testes
npm run test             # Todos os testes
npm run test:unit        # Unitarios (Vitest)
npm run test:components  # Componentes (Vitest)
npm run test:e2e         # E2E (Cypress)

# Build
npm run build            # Next.js build
npm run tauri:build      # Tauri build (produção)
# Database (rusqlite)

O banco de dados e um arquivo `.planner` (SQLite) gerenciado pelo Rust via rusqlite. Nao ha migrations manuais — o schema e gerenciado pelo codigo Rust (Database::run_migrations).

# Prisma (transicao)

O schema Prisma em `prisma/schema.prisma` sera removido quando a migracao para Tauri Commands for completa. Por enquanto:

npm run db:migrate       # Criar migration (legado)
npm run db:push          # Push schema (legado)
npm run db:studio        # Prisma Studio (legado)
```

---

## Referencias

- [README.md](./README.md) — Indice e fonte da verdade
- [ESPECIFICACAO.md](./ESPECIFICACAO.md) — Especificacao funcional
- [GUARDRAILS.md](./GUARDRAILS.md) — Regras nao negociáveis
- [ADR-011](./ADRS/011-nextjs-tauri-architecture.md) — Decisao arquitetural completa (stack + dados)
- [ADR-001](./ADRS/001-transaction-schema-and-engine.md) — Schema de transacoes e engine
- [ADR-002](./ADRS/002-valores-em-centavos.md) — Valores monetarios como inteiros
- [ADR-005](./ADRS/005-liquid-glass-ui-design-system.md) — Design System Liquid Glass
- [ADR-006](./ADRS/006-goals-system-architecture.md) — Arquitetura de Metas
- [PRINCIPIOS-DE-TRABALHO.md](../user_refs/PRINCIPIOS-DE-TRABALHO.md) — Principios de processo e colaboracao

---

## Historico de Mudancas

| Data | Mudanca | Autor |
|------|---------|-------|
| 2026-07-01 | Reescrita: Tauri Commands como camada primaria, API Routes como auxiliar | Assistant |
| 2026-06-30 | Reescrita inicial: arquitetura hibrida Next.js 16 + Tauri 2 + Rust | Assistant |
| 2026-03-17 | Criacao inicial | Miguel Martins |