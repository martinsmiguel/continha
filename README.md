---
title: Continha
type: project-readme
created: 2026-03-17
author: Miguel Martins
language: en
last_updated: 2026-03-20
---

# Continha

**Offline Collaborative Financial Coordination System**

[![Tauri](https://img.shields.io/badge/Tauri-2.0-blue)](https://tauri.app)
[![Rust](https://img.shields.io/badge/Rust-1.70+-orange)](https://rust-lang.org)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-5-red)](https://kit.svelte.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://typescriptlang.org)
[![SQLite](https://img.shields.io/badge/SQLite-3.40+-green)](https://sqlite.org)

---

## What is

Continha is a 100% offline desktop application designed to facilitate collaborative financial management based on interpersonal agreements between small groups (2-8 people) with pre-established trust relationships.

### Value Proposition

- **Replaces chaotic spreadsheets** and verbal agreements with structured records
- **100% offline operation** - total data sovereignty
- **Single portable file** (`.planner`) - trivial backup and migration
- **Focus on mediation**, not automation - tool for financial conversations

---

## Tech Stack

```
Frontend (Shell)
SvelteKit 5 + TypeScript
TailwindCSS
Vite
|
| IPC (Tauri)
v
Backend (Core)
Rust
SQLite (sqlx)
Tauri 2.0
|
v
Operating System
File System + File Locking
```

### Components

- **Tauri 2.0:** Cross-platform desktop framework
- **Rust:** Backend with performance and security
- **SQLite:** Single-file relational database
- **SvelteKit:** Reactive frontend
- **TypeScript:** Static typing
- **TailwindCSS:** Utility-first styling

---

## Requirements

### Development

- **Rust:** 1.70+ (2021 Edition)
- **Node.js:** 18.0+
- **npm:** 9.0+

### macOS

```bash
# Xcode Command Line Tools
xcode-select --install
```

---

## Installation

```bash
# 1. Clone repository
git clone https://github.com/your-org/continha.git
cd continha

# 2. Install Node dependencies
npm install

# 3. Verify Tauri installation
npm run tauri -- --version

# 4. Install Rust dependencies (automatic on first build)
cd src-tauri
cargo build
cd ..

# 5. Run in development mode
npm run tauri dev
```

---

## Development

### Useful Commands

```bash
# Development
npm run tauri dev   # Starts complete app (Rust + frontend)
npm run dev         # Frontend only (port 1420)
cargo run           # Backend only (in src-tauri folder)

# Build
npm run tauri build # Production build
npm run check       # TypeScript check
npm run lint        # ESLint + Prettier

# Tests
cargo test          # Rust tests
npm run test        # Frontend tests
npm run test:e2e    # E2E tests (when configured)
```

### Project Structure

```
continha/
├── src-tauri/          # BACKEND (Core) - Rust
│   ├── src/
│   │   ├── main.rs     # Entry point
│   │   ├── lib.rs      # Core library
│   │   ├── commands/   # Tauri commands
│   │   ├── core/       # Business logic
│   │   ├── db/         # Persistence
│   │   └── utils/      # Utilities
│   ├── Cargo.toml
│   └── tauri.conf.json
│
├── src/                # FRONTEND (Shell) - SvelteKit
│   ├── routes/         # SvelteKit routes
│   ├── lib/            # Components and logic
│   │   ├── components/ # Reusable components
│   │   ├── stores/     # Global state
│   │   ├── services/   # Backend communication
│   │   └── types/      # TypeScript definitions
│   ├── styles/         # Global styles
│   └── app.html
│
├── docs/               # Documentation
│   ├── GUARDRAILS.md   # Non-negotiable rules
│   ├── adrs/           # Architecture decisions
│   ├── product/        # Specification
│   ├── runbooks/       # Procedures
│   └── memory/         # Lessons learned
│
├── dev-tools/          # Scripts and tools
│   ├── AI_INSTRUCTIONS.md  # AI instructions
│   ├── DEVELOPMENT.md      # Development standards
│   ├── SETUP.md            # Environment setup
│   └── scripts/
│       ├── validate-docs.sh
│       └── validate-guardrails.sh
│
├── static/             # Static assets
├── tests/              # Tests
└── README.md           # This file
```

---

## Documentation

| Document | Description |
|----------|-------------|
| [GUARDRAILS](docs/GUARDRAILS.md) | Non-negotiable project rules |
| [ADRs](docs/adrs/) | Architecture decisions |
| [Overview](docs/product/OVERVIEW.md) | Product specification |
| [Setup](dev-tools/SETUP.md) | Environment setup |
| [Development](dev-tools/DEVELOPMENT.md) | Development standards |
| [Runbooks](docs/runbooks/) | Operational procedures |
| [CHANGELOG](CHANGELOG.md) | Change history |

### Validation

Before commit, run:

```bash
# Validate documentation
./dev-tools/scripts/validate-docs.sh

# Validate guardrails
./dev-tools/scripts/validate-guardrails.sh
```

---

## Core/Shell Architecture

```
SHELL (UI, State, Interaction)
- Visual components
- Navigation
- State management
- IPC communication
|
| IPC Interface
v
CORE (Logic, Persistence)
- Transaction Engine
- Financial calculations
- Database access
- Migrations
```

**Golden Rule:** Core must be testable independently of Shell.

---

## Fundamental Principles

### 1. Continuous Cash Flow (Rollover)
End of period balance becomes start of next period balance.

### 2. Shadow Buffer
Real Liquidity = Available Balance - Future Commitments

### 3. Intention vs Reality Separation
Budgets vs Executions - divergences generate basis for renegotiation

### 4. Offline-First
100% offline, single file (.planner), radical portability.

---

## Contributing

### PR Checklist

- [ ] Code tested
- [ ] Documentation updated
- [ ] Guardrails respected (`./dev-tools/scripts/validate-guardrails.sh`)
- [ ] CHANGELOG.md updated
- [ ] No TODOs/FIXMEs in code

### Commit Conventions

Format: `type(scope): description`

- `feat(core):` - New core functionality
- `feat(ui):` - New UI functionality
- `fix(db):` - Database bug fix
- `docs(adr):` - New ADR
- `refactor:` - Refactoring

---

## License

[MIT](LICENSE) - See LICENSE file for details.

---

**Version:** 0.1.0
**Status:** In development
**Last updated:** 2026-03-20
