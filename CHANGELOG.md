# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Added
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
