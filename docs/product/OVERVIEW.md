# Continha - Product Overview

**Offline Collaborative Financial Coordination System**

**Version:** 0.1.0
**Date:** 2026-06-30
**Status:** Active Development

---

## What This Is

Continha is a 100% offline desktop application designed to facilitate collaborative financial management based on interpersonal agreements between small groups (2-8 people) with pre-established trust relationships.

**Simple example:**
```
You type: "Joao spent R$150 at the market, paid with debit"
System records: Transaction linked to member Joao
System calculates: Available balance immediately reduced
System shows: "Available balance: R$ -150.00"
```

### What This Is NOT

- Not an accounting system (doesn't calculate net worth)
- No bank integration (doesn't consume APIs)
- Not formal compliance/auditing
- Not real-time multi-user
- No granular privacy within a planner

---

## Vision and Mission

**Vision:**
Make collaborative financial management accessible and transparent for all types of groups, without depending on online infrastructure or the complexity of accounting systems.

**Mission:**
Provide a simple, offline, and portable tool that replaces chaotic spreadsheets and verbal agreements, focusing on financial mediation rather than complete automation.

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────┐
│ PRESENTATION LAYER                          │
│ (Next.js 16 + React 19 + Zustand)            │
│ - UI/UX                                     │
│ - State Management (Zustand)                │
│ - Event Handling                            │
└─────────────────────────────────────────────┘
│
│ IPC (Tauri Commands)
↓
┌─────────────────────────────────────────────┐
│ APPLICATION LAYER                           │
│ (Tauri Commands + Services)                 │
│ - API Interface                             │
│ - Request/Response                          │
│ - Authentication/Authorization              │
└─────────────────────────────────────────────┘
│
↓
┌─────────────────────────────────────────────┐
│ DOMAIN LAYER                                │
│ (Transaction Engine + Business Logic)       │
│ - Transaction Validation                    │
│ - Liquidity Calculation                     │
│ - Rollover Logic                            │
│ - Shadow Buffer                             │
└─────────────────────────────────────────────┘
│
↓
┌─────────────────────────────────────────────┐
│ INFRASTRUCTURE LAYER                        │
│ (Repositories + SQLite + File System)       │
│ - Data Persistence                          │
│ - File Locking                              │
│ - Migrations                                │
└─────────────────────────────────────────────┘
```

### Main Components

| Component | Technology | Responsibility |
|-----------|------------|----------------|
| Frontend | Next.js 16 + React 19 + Zustand + shadcn/ui | User interface |
| Backend | Rust + Tauri 2.0 | Business logic |
| Database | SQLite | Data persistence |
| IPC | Tauri Commands | Frontend/backend communication |
| File System | OS Native | .planner storage |

---

## Pipeline / Main Flow

### Transaction Creation Flow

| Phase | Input | Processing | Output |
|-------|-------|------------|--------|
| 1 | Filled form | Field validation | Validated data |
| 2 | Validated data | Tauri command invoked | Request to Core |
| 3 | Request received | TransactionValidator | Business validation |
| 4 | Validated data | TransactionProcessor | Impact calculation |
| 5 | Calculated impact | Repository | SQLite persistence |
| 6 | Saved data | Response | UI updated |

### Liquidity Calculation Flow

```
Available Balance = Confirmed Income - Immediate Expenses
Future Commitments = Pending Credits + Pending Installments
Real Liquidity = Available Balance - Future Commitments
```

---

## Security Guardrails

| ID | Rule | Why |
|----|------|-----|
| G-S01 | Secrets never versioned | Permanent leak in Git |
| G-S02 | File locking mandatory | Prevents data corruption |
| G-S03 | Input validation on all entries | Prevents SQL injection |
| G-S04 | Data sanitization on display | Prevents XSS |

---

## Quick Start

### For Developers

```bash
# Installation
git clone <repo>
cd continha
npm install

# Development
npm run tauri dev

# Build
npm run tauri build
```

### For Users

```bash
# Download release
# Extract
# Run Continha.app (macOS) or Continha.exe (Windows)

# Create first planner
# Add members
# Register transactions
```

---

## Roadmap

### Phase 1: Foundation (Weeks 1-4)
- [x] Tauri 2.0 + Next.js 16 + React 19 setup
- [x] Documentation structure
- [x] Initial SQLite schema
- [x] Basic Transaction Engine
- [x] Basic UI (CRUD transactions)
- [x] Liquid Glass Design System
- [x] Dashboard with real data
- [x] Transaction CRUD pages
- [x] Zustand stores for state management
- [x] shadcn/ui components

### Phase 2: Essential Features (Weeks 5-12)
- [ ] Goals System (Sinking Funds)
- [ ] Budget System
- [ ] Basic reports
- [ ] Multi-member

### Phase 3: Polish (Weeks 13-20)
- [ ] Advanced UX/UI
- [ ] Performance
- [ ] Accessibility
- [ ] Internationalization

### Phase 4: Launch (Weeks 21-24)
- [ ] Multi-platform packaging
- [ ] Code signing
- [ ] Auto-update
- [ ] Website and documentation

---

## Success Metrics

| Metric | Current | Phase 1 Target | Launch Target |
|--------|---------|----------------|---------------|
| Test coverage | 0% | 80% | 90% |
| Startup time | - | < 3s | < 2s |
| Transaction time | - | < 100ms | < 50ms |
| Build passing | - | 100% | 100% |
| Documentation updated | 100% | 100% | 100% |

---

## ADRs

| ID | Title | Status |
|----|-------|--------|
| ADR-000 | Documentation as Code Strategy | accepted |
| ADR-001 | Transaction Schema and Engine | accepted |
| ADR-002 | Valores monetarios em centavos | accepted |
| ADR-005 | Liquid Glass UI Design System | accepted |
| ADR-006 | Goals System Architecture | accepted |
| ADR-007 | Onboarding Flow and App State | superseded |
| ADR-008 | Multi-User Planner System | proposed |
| ADR-009 | Flexible Navigation Architecture | accepted |
| ADR-010 | Frontend Migration to React | accepted |
| ADR-011 | Next.js + Tauri Architecture | accepted |

---

## Contributing

See [README.md](../../README.md) for contribution details.

---

## Troubleshooting

### Issue: "database locked" error
**Cause:** Multiple simultaneous connections
**Solution:** Check file locking and connection pool

### Issue: Hot reload not working
**Solution:**
```bash
npm run dev # Frontend
# Another terminal:
cd src-tauri && cargo watch -x run
```

---

**Document generated for the Continha Project**

> "Release early, release often, but never break the core."
