---
title: Continha Documentation Index
type: memory
created: 2026-06-30
author: Miguel Martins
language: en-us
last_updated: 2026-07-04
---

# Continha Documentation

> **Single Source of Truth.** This document is the authoritative entry point to all Continha documentation. When in doubt, trust this file.

---

## Project Overview

**Continha** is a desktop application for multi-user financial control. It allows users to create and manage financial planners (`.planner` files), track transactions, set goals, and collaborate with multiple members — all while keeping data 100% offline and local.

| Attribute | Value |
|-----------|-------|
| **Type** | Desktop application (cross-platform) |
| **Frontend** | React 18 + Vite 6 + Tailwind 3 |
| **Shell** | Tauri 2 |
| **Backend** | Rust + SQLite |
| **File Format** | `.planner` (SQLite database file) |
| **Offline-First** | Yes — no external APIs |

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Desktop Shell | Tauri | 2.x | Native window, IPC, OS integration |
| UI Library | React | 18.x | Component library |
| Build Tool | Vite | 6.x | Bundler, dev server, HMR |
| Styling | Tailwind CSS | 3.x | Utility-first CSS |
| State Management | Zustand | 5.x | Client-side state (navigation, preferences) |
| Forms | React Hook Form | 7.x | Form handling |
| Validation | Zod | 4.x | Schema validation |
| Backend Language | Rust | 2021 Edition | Business logic, data access |
| Database Driver | rusqlite | 0.32 | Native SQLite access |
| Database | SQLite (.planner) | 3.x | Embedded, file-based database |

---

## Project Structure

```
continha/
├── src/                          # React frontend (Vite)
│   ├── main.tsx                  # Entry point (ReactDOM.createRoot)
│   ├── App.tsx                   # Root component (state machine view switcher)
│   ├── global.css                # Design tokens (300+ CSS variables)
│   ├── components/               # React components (shadcn/ui, base)
│   ├── contracts/                # Screen contracts (Principle #29)
│   ├── features/                 # Feature-based modules
│   ├── hooks/                    # Custom React hooks
│   ├── lib/                      # Utilities, helpers
│   ├── store/ + stores/          # Zustand stores
│   └── services/                 # Browser & Tauri service wrappers
│
├── src-tauri/                    # Tauri + Rust backend (camada de dados primaria)
│   ├── src/
│   │   ├── commands/             # Tauri Commands (interface publica)
│   │   ├── engine/               # Regras de negocio
│   │   ├── models/               # Entidades de dominio
│   │   ├── repositories/         # Acesso a dados (rusqlite)
│   │   ├── mocks/                # Dados mock para desenvolvimento
│   │   └── lib.rs                # App state, inicializacao
│   ├── Cargo.toml                # Dependencias Rust
│   └── tauri.conf.json           # Configuracao Tauri
│
├── docs/                         # Documentacao
│   ├── README.md                 # Este arquivo — indice e fonte da verdade
│   ├── ARQUITETURA.md            # Arquitetura e responsabilidades
│   ├── ROTEIRO_DE_USO.md         # Fluxo de uso
│   ├── ADRS/                     # Decisoes arquiteturais (permanentes)
│   ├── product/                  # Documentacao de produto
│   └── runbooks/                 # Procedimentos operacionais
│
├── tests/                        # Testes (Vitest + Testing Library)
├── public/                       # Ativos estaticos
└── scripts/                      # Scripts utilitarios
```

---

## Documentation Map

| Document | Type | Language | Status | Description |
|----------|------|----------|--------|-------------|
| `architecture.md` | Architecture | pt-br | Active | Architecture, layers, IPC communication |
| `specification.md` | Specification | pt-br | Active | Full system specification |
| `usage-guide.md` | Runbook | pt-br | Active | User journey walkthrough |
| `product/OVERVIEW.md` | Product | en | Active | Product overview and security |
| `runbooks/frontend-migration-react.md` | Runbook | en | Active | Frontend migration runbook |
| `adrs/000-define-documentation-strategy.md` | ADR | pt-br | Accepted | Documentation strategy |
| `adrs/001-transaction-schema-and-engine.md` | ADR | pt-br | Accepted | Transaction schema and engine |
| `adrs/002-valores-em-centavos.md` | ADR | pt-br | Accepted | Monetary value storage |
| `adrs/005-liquid-glass-ui-design-system.md` | ADR | pt-br | Accepted | UI design system |
| `adrs/006-goals-system-architecture.md` | ADR | pt-br | Accepted | Goals (sinking funds) system |
| `adrs/007-onboarding-flow-and-app-state.md` | ADR | pt-br | Superseded | Rigid onboarding (see ADR-009) |
| `adrs/008-multi-user-planner-system.md` | ADR | pt-br | Proposed | Multi-user invitations and roles |
| `adrs/009-flexible-navigation-architecture.md` | ADR | pt-br | Accepted | Flexible hub-and-spoke navigation |
| `adrs/010-frontend-migration-react.md` | ADR | pt-br | Accepted | Frontend migration to React |
| `adrs/011-nextjs-tauri-architecture.md` | ADR | pt-br | Superseded | Original Next.js proposal (see ADR-010) |
| `ADRS/010-frontend-migration-react.md` | ADR | pt | Superseded | Migration to React (see ADR-011) |
| `ADRS/011-nextjs-tauri-architecture.md` | ADR | pt | Accepted | Full architecture: stack + data layer |
| `product/OVERVIEW.md` | Product | en | Active | Product overview and roadmap |
| `runbooks/frontend-migration-react.md` | Runbook | en | Active | Frontend migration steps |

---

## Quick Start

### Prerequisites

- [Rust](https://rustup.rs/) (latest stable)
- [Node.js](https://nodejs.org/) (LTS)
- [Tauri CLI](https://tauri.app/start/prerequisites/)

### Development

```bash
# Install dependencies
npm install

# Vite dev server (port 1420)
npm run dev

# Tauri dev (frontend + backend)
npm run tauri dev
```

### Building

```bash
# Build frontend + Tauri desktop app
npm run tauri build
```

---

## Architecture Highlights

1. **Tauri IPC as Primary Channel**: The frontend calls Rust via `invoke('commandName', { ... })` — message passing nativo, sem HTTP. All data operations go through Tauri Commands.

2. **Core-First (G-A01)**: Business logic lives in Rust (`src-tauri/src/engine/`). The frontend calls Tauri Commands; never the reverse. Layers: Models → Engine → Repositories → Commands → Frontend.

3. **Offline-First (G-A02)**: All data is stored in a local `.planner` file (SQLite via rusqlite). No external APIs are used.

4. **Clean Architecture**: Domain (models) → Use Cases (engine) → Interface Adapters (commands) → Infrastructure (repositories, SQLite).

5. **Screen Contracts**: Each screen has a contract in `src/contracts/{screen}.contract.ts` defining its state, actions, and commands consumed.

See [`ARQUITETURA.md`](./ARQUITETURA.md) for the full architecture document.

---

## Contributing to Documentation

- ADRs are permanent. Mark superseded ones; do not delete
- Keep this `README.md` updated when adding or changing documents

---

## Change History

| Date | Change | Author |
|------|--------|--------|
| 2026-07-04 | Stack corrected: React 18 + Vite 6 + Tailwind 3; removed Next.js, TanStack Query, Prisma references | Assistant |
| 2026-07-01 | Stack corrected: Tauri IPC como canal primario, API Routes auxiliares | Assistant |
| 2026-06-30 | Created unified documentation index, clarified hybrid Next.js + Tauri architecture | Assistant |
