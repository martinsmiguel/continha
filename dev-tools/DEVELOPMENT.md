---
title: Development Standards
type: guide
created: 2026-03-17
author: Miguel Martins
language: en
---

# Development Standards

**Version:** 1.0
**Last updated:** 2026-03-17

---

## Philosophy: Core-First

**Always implement Core before Shell:**

```
Correct order:
1. Define data models (Rust structs)
2. Implement business logic (Engine)
3. Create repositories (database access)
4. Expose Tauri commands
5. Build interface (UI)

Incorrect order:
[X] Never start with UI
```

---

## Definition of Done

A feature is done when:

- [ ] Code implemented following standards
- [ ] Unit tests written and passing (>80% coverage)
- [ ] Documentation updated (comments + ADR if needed)
- [ ] Code review approved (PR)
- [ ] CI/CD passing (lint, tests, build)
- [ ] Manually tested in dev environment
- [ ] No TODOs or FIXMEs in code
- [ ] CHANGELOG.md updated

---

## Feature Lifecycle

```
+-------------+ +-------------+ +-------------+
| ANALYSIS    | --> | DESIGN      | --> | DOCUMENT    |
|             |     |             |     | (ADR/Spec)  |
+-------------+ +-------------+ +-------------+
|
↓
+-------------+ +-------------+ +----------------+
| DEPLOY      | <-- | TEST        | <-- | IMPLEMENTATION |
|             |     |             |     |                |
+-------------+ +-------------+ +----------------+
```

---

## Commit Conventions

**Format:** `type(scope): description`

### When to Commit

**Do commit when:**
- A work unit is complete and working
- Tests pass locally
- Change can be described in one sentence
- You would describe it to someone in 10 seconds

**Don't commit when:**
- Code doesn't compile or tests fail
- Mixing unrelated changes (refactor + feature + fix)
- Just "saving" incomplete work

### Types

| Type | When to Use | Example |
|------|-------------|---------|
| `feat` | New feature, visible change to user | `feat(ui): add transaction list view` |
| `fix` | Bug fix | `fix(core): handle null pointer in calculator` |
| `docs` | Documentation only | `docs(readme): update setup instructions` |
| `refactor` | Code change without behavior change | `refactor(db): simplify query builder` |
| `test` | Adding or updating tests | `test(core): add validation unit tests` |
| `chore` | Build/CI/config changes | `chore(deps): update tauri to v2.0` |

### Scopes

| Scope | Description |
|-------|-------------|
| `core` | Business logic, domain models |
| `db` | Database, migrations, repositories |
| `ui` | Frontend components, React |
| `api` | Tauri commands, IPC |
| `docs` | Documentation files |
| `config` | Configurations, build files |

### Good Examples

```bash
# Creating a new feature
feat(core): implement monthly rollover calculation

# Fixing a bug you found
fix(db): resolve connection leak in transaction repo

# Improving code without changing behavior
refactor(api): extract validation to separate module

# Updating documentation
docs(setup): add troubleshooting for port conflicts

# Adding tests
test(core): add edge cases for date validation
```

---

## Git Workflow

### Branch Model

```
main (protected)
↑
develop (integration)
↑
feature/* (feature branches)
↑
hotfix/* (urgent fixes)
```

### When to Create a Branch

Create a new branch when:
- Starting work on a new feature or bug fix
- Work will take more than one commit
- Want to experiment without affecting develop

**Branch naming:**
```
feature/add-user-authentication
fix/memory-leak-in-parser
refactor/simplify-transaction-repo
```

### Process

**1. Create Branch**

```bash
git checkout develop
git pull origin develop
git checkout -b feature/descriptive-name
```

**2. Make Commits**

Keep commits atomic and focused:

```bash
git add src/core/validator.rs
git commit -m "feat(core): add transaction validation"

git add tests/
git commit -m "test(core): add validation test cases"
```

**3. Push and Create PR**

```bash
git push -u origin feature/descriptive-name
# Create PR via GitHub to merge into develop
```

**4. Merge**

```bash
# After PR approval
git checkout develop
git merge --no-ff feature/descriptive-name
git push origin develop
# Delete feature branch
```

### Commit Tree Hygiene

**Best practices:**
- Rebase feature branches on develop before merging (keeps linear history)
- Squash "WIP" or fixup commits before merging
- Never force push on main or develop
- Delete merged branches to keep repository clean

```bash
# Clean merged branches
git branch --merged develop | grep -v develop | xargs git branch -d

# Interactive rebase to clean commits
git rebase -i develop
```

---

## Code Review Checklist

**Reviewer must verify:**

- [ ] Code follows project standards
- [ ] Tests were added/updated
- [ ] No dead or commented code
- [ ] Adequate error handling
- [ ] No obvious security vulnerabilities
- [ ] Performance considered
- [ ] Documentation updated (if needed)
- [ ] CHANGELOG updated
- [ ] Build passing locally
- [ ] `./dev-tools/scripts/validate-guardrails.sh` passes

---

## Naming Conventions

### Rust (Backend)

| Type | Convention | Example |
|------|------------|---------|
| Types | PascalCase | `Transaction`, `Member` |
| Traits | PascalCase | `Repository`, `Validator` |
| Enums | PascalCase | `TransactionType` |
| Functions | snake_case | `create_transaction` |
| Variables | snake_case | `transaction_id` |
| Modules | snake_case | `transaction_repo` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_TRANSACTION_AMOUNT` |

### TypeScript/React (Frontend)

| Type | Convention | Example |
|------|------------|---------|
| Classes | PascalCase | `TransactionService` |
| Interfaces | PascalCase | `TransactionProps` |
| Types | PascalCase | `TransactionType` |
| Enums | PascalCase | `PaymentMethod` |
| Functions | camelCase | `createTransaction` |
| Variables | camelCase | `transactionId` |
| Constants | SCREAMING_SNAKE_CASE | `API_BASE_URL` |
| Components | PascalCase.tsx | `TransactionForm.tsx` |
| Props | PascalCase + Props | `TransactionFormProps` |
| Hooks | camelCase starting with 'use' | `useTransaction` |
| Stores | camelCase + 'Store' | `useTransactionStore` |

### Files

| Type | Convention | Example |
|------|------------|---------|
| General files | kebab-case | `transaction-form.ts` |
| React components | PascalCase.tsx | `TransactionForm.tsx` |
| React hooks | camelCase.ts | `useTransaction.ts` |
| Zustand stores | camelCase-store.ts | `transaction-store.ts` |
| Rust | snake_case.rs | `transaction_repo.rs` |

---

## Useful Commands

### Development

```bash
# Full app (Rust + frontend)
npm run tauri dev

# Frontend only (hot reload)
npm run dev

# Backend only (another terminal)
cd src-tauri && cargo run

# TypeScript check
npm run check

# Lint
npm run lint
npm run format
```

### Tests

```bash
# Rust
cargo test
cargo test --lib
cargo test --bin

# Frontend
npm run test
npm run test:e2e
```

### Build

```bash
# Development
cargo build

# Production
npm run tauri build

# Clean
cargo clean
```

### Database

```bash
# Run migrations
cargo run --bin migrate

# Seed data
cargo run --bin seed
```

---

## Recommended IDE (VS Code)

### Extensions

- `rust-lang.rust-analyzer` - Rust
- `tauri-apps.tauri-vscode` - Tauri
- `dbaeumer.vscode-eslint` - ESLint
- `esbenp.prettier-vscode` - Prettier
- `bradlc.vscode-tailwindcss` - Tailwind
- `dsznajder.es7-react-js-snippets` - React snippets
- `formulahendry.auto-rename-tag` - React auto-rename

### Settings

`.vscode/settings.json`:

```json
{
  "rust-analyzer.cargo.features": "all",
  "rust-analyzer.checkOnSave.command": "clippy",
  "rust-analyzer.procMacro.enable": true,
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[rust]": {
    "editor.defaultFormatter": "rust-lang.rust-analyzer"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

## Documentation Triggers

| Code Change | Documents to Update |
|-------------|---------------------|
| New feature | CHANGELOG.md, relevant runbook |
| Bug fix | CHANGELOG.md |
| API change | CHANGELOG.md, README.md |
| Architectural change | CHANGELOG.md, ADR/ |
| Build fix | CHANGELOG.md |
| New dependency | CHANGELOG.md |

---

## References

- [Rust Style Guide](https://doc.rust-lang.org/1.0.0/style/README.html)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Tauri Development](https://tauri.app/v1/guides/development/development-cycle)
