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

### Configured
- Rust + Node.js development environment
- Hot reload for frontend and backend
- Multi-platform build (Windows, macOS, Linux)

### AI Collaboration
- **Model:** Kimi K2.5 (Moonshot AI / Nvidia)
- **Date:** 2026-03-18
- **Mode:** Pair Programming
- **Context:** Implementation Phase 1 - Foundation
- **Scope:** ADR-001, Models, Engine, Repositories, Commands
- **Iterations:** ~15 compilation and correction rounds

---

## [0.1.0] - 2026-03-17

### Added
- Initial project setup
- Tauri 2.0 base structure
- SvelteKit with TypeScript configuration
