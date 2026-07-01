---
title: Continha Documentation Index
type: documentation-index
created: 2026-06-30
author: Miguel Martins
language: en
last_updated: 2026-07-01
---

# Continha Documentation

> **Single Source of Truth.** This document is the authoritative entry point to all Continha documentation. When in doubt, trust this file.

---

## Project Overview

**Continha** is a desktop application for multi-user financial control. It allows users to create and manage financial planners (`.planner` files), track transactions, set goals, and collaborate with multiple members — all while keeping data 100% offline and local.

| Attribute | Value |
|-----------|-------|
| **Type** | Desktop application (cross-platform) |
| **Frontend** | Next.js 16 (App Router) + React 19 + Tailwind 4 |
| **Shell** | Tauri 2 |
| **Backend** | Rust + SQLite |
| **File Format** | `.planner` (SQLite database file) |
| **Offline-First** | Yes — no external APIs |

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Desktop Shell | Tauri | 2.x | Native window, IPC, OS integration |
| UI Framework | Next.js (App Router) | 16.x | Frontend SPA routing, layouts |
| UI Library | React | 19.x | Component library |
| Styling | Tailwind CSS | 4.x | Utility-first CSS |
| State Management | Zustand | 5.x | Client-side state (navigation, preferences) |
| Server State | TanStack Query | 5.x | Cache and sync for invoke() calls |
| Forms | React Hook Form | 7.x | Form handling |
| Validation | Zod | 4.x | Schema validation |
| Backend Language | Rust | 2021 Edition | Business logic, data access |
| Database Driver | rusqlite | 0.32 | Native SQLite access |
| Database | SQLite (.planner) | 3.x | Embedded, file-based database |

---

## Project Structure

```
continha/
├── src/                          # Next.js frontend
│   ├── app/                      # App Router (pages, layouts, API routes)
│   │   ├── api/                  # Internal API routes (seed, reports, etc.)
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Entry page
│   ├── components/               # React components (ui, features)
│   ├── contracts/                # Screen contracts (Principle #29)
│   ├── features/                 # Feature-based modules
│   ├── hooks/                    # Custom React hooks
│   ├── lib/                      # Utilities, helpers
│   └── store/                    # Zustand stores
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
│   ├── GUARDRAILS.md             # Regras nao negociáveis
│   ├── ROTEIRO_DE_USO.md         # Fluxo de uso
│   ├── ADRS/                     # Decisoes arquiteturais (permanentes)
│   ├── product/                  # Documentacao de produto
│   └── runbooks/                 # Procedimentos operacionais
│
├── prisma/                       # Schema Prisma (transicao — sera removido)
└── user_refs/                    # Principios de trabalho
```

---

## Documentation Map

| Document | Type | Language | Status | Description |
|----------|------|----------|--------|-------------|
| `ARQUITETURA.md` | Architecture | pt | Active | Architecture, layers, IPC communication |
| `GUARDRAILS.md` | Guardrails | en | Active | Non-negotiable project rules |
| `ROTEIRO_DE_USO.md` | Runbook | pt | Active | User journey walkthrough |
| `ADRS/000-define-documentation-strategy.md` | ADR | pt | Accepted | Documentation strategy |
| `ADRS/001-transaction-schema-and-engine.md` | ADR | pt | Accepted | Transaction schema and engine |
| `ADRS/002-valores-em-centavos.md` | ADR | pt | Accepted | Monetary value storage (renumbered) |
| `ADRS/005-liquid-glass-ui-design-system.md` | ADR | pt | Accepted | UI design system |
| `ADRS/006-goals-system-architecture.md` | ADR | pt | Accepted | Goals (sinking funds) system |
| `ADRS/007-onboarding-flow-and-app-state.md` | ADR | pt | Superseded | Rigid onboarding (see ADR-009) |
| `ADRS/008-multi-user-planner-system.md` | ADR | pt | Proposed | Multi-user invitations and roles |
| `ADRS/009-flexible-navigation-architecture.md` | ADR | pt | Proposed | Flexible hub-and-spoke navigation |
| `ADRS/010-frontend-migration-react.md` | ADR | pt | Superseded | Migration to React (see ADR-011) |
| `ADRS/011-nextjs-tauri-architecture.md` | ADR | pt | Accepted | Full architecture: stack + data layer (veja referencias externas no ADR) |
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

# Run in development mode (Tauri + Next.js)
npm run tauri:dev

# Or separately:
npm run dev          # Next.js dev server (port 3001)
npm run tauri dev    # Tauri dev (depends on above)
```

### Building

```bash
# Build for production
npm run tauri:build
```

---

## Architecture Highlights

1. **Tauri IPC as Primary Channel**: The frontend calls Rust via `invoke('commandName', { ... })` — message passing nativo, sem HTTP. Next.js API Routes exist only for auxiliary operations (seed, reports, LLM).

2. **Core-First (G-A01)**: Business logic lives in Rust (`src-tauri/src/engine/`). The frontend calls Tauri Commands; never the reverse. Layers: Models → Engine → Repositories → Commands → Frontend.

3. **Offline-First (G-A02)**: All data is stored in a local `.planner` file (SQLite via rusqlite). No external APIs are used.

4. **Clean Architecture**: Domain (models) → Use Cases (engine) → Interface Adapters (commands) → Infrastructure (repositories, SQLite).

5. **Screen Contracts**: Each screen has a contract in `src/contracts/{screen}.contract.ts` defining its state, actions, and commands consumed.

See [`ARQUITETURA.md`](./ARQUITETURA.md) for the full architecture document.

---

## Contributing to Documentation

- Follow the [Guardrails](./GUARDRAILS.md) for all changes
- See [Principles of Work](../../user_refs/PRINCIPIOS-DE-TRABALHO.md) (pt) for process and collaboration rules
- ADRs are permanent. Mark superseded ones; do not delete
- Keep this `README.md` updated when adding or changing documents

---

## Change History

| Date | Change | Author |
|------|--------|--------|
| 2026-07-01 | Stack corrected: Tauri IPC como canal primario, API Routes auxiliares; react-hook-form + Zod + rusqlite adicionados | Assistant |
| 2026-06-30 | Created unified documentation index, clarified hybrid Next.js + Tauri architecture | Assistant |