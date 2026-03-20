---
title: Documentation - Continha
type: documentation
created: 2026-03-17
author: Miguel Martins
language: en
---

# Documentation - Continha

**Offline Collaborative Financial Coordination System**

---

## Index

This folder contains all Continha project documentation.

### Structure

```
docs/
├── README.md # This file
├── GUARDRAILS.md # Non-negotiable rules
├── adrs/ # Architecture Decision Records
│ └── 0-define-documentation-strategy.md
├── product/ # Product specification
│ └── OVERVIEW.md
├── runbooks/ # Operational procedures
└── memory/ # Lessons learned (append-only)
```

---

## Document Types

### ADR (Architectural Decision Record)

**When to use:**
- Changing system architecture
- Choosing core technology
- Defining code standards
- Changing workflow

**Template:** Use `GUARDRAILS.md` structure as reference

---

### Runbook

**When to use:**
- Operational procedures
- Onboarding
- Recurring operations

**Rule:** Validate by executing 3x before publishing

---

### Memory

**When to use:**
- After incidents
- After team reflections
- Migration lessons

**Rule:** **NEVER edit** (append-only)

---

## Update Process

### Update Triggers

| Code Change | Documents to Update |
|-------------|---------------------|
| New feature | CHANGELOG.md, README.md, runbook |
| Bug fix | CHANGELOG.md |
| API change | CHANGELOG.md, README.md |
| Architectural change | CHANGELOG.md, ADR/ |
| Build fix | CHANGELOG.md |

### Update Checklist

Before commit:

- [ ] CHANGELOG.md updated with changes
- [ ] README.md updated if API/usage changed
- [ ] ADR created if architectural change
- [ ] Runbook updated/created if procedure changed
- [ ] Validations pass (./dev-tools/scripts/validate-docs.sh)

### Workflow

```
1. Implement change in code
2. Identify documentation trigger
3. Update relevant documents
4. Run validations
5. Commit with descriptive message
6. PR with documentation review
```

---

## Validation

### Available Scripts

```bash
# Validate documentation
./dev-tools/scripts/validate-docs.sh

# Validate guardrails
./dev-tools/scripts/validate-guardrails.sh
```

### CI/CD Integration

Validation scripts can be run manually:

```bash
./dev-tools/scripts/validate-docs.sh
./dev-tools/scripts/validate-guardrails.sh
```

---

## Conventions

### Language Strategy

**Frontmatter (Metadata):**
- Always in English
- See `GUARDRAILS.md` for frontmatter format specification

**Content Language:**

| Document Type | Content Language | Reason |
|---------------|------------------|--------|
| README, Product Overview, Guardrails, Runbooks | English | Universal access, technical convention |
| AI Instructions | English | Consistency with technical docs |
| ADRs, Memories | Developer's native language | Rich context, nuanced decisions |

**Principle:** Documents describing *decisions* (ADRs, Memories) gain quality when written in the developer's native language. Documents describing *usage* must be globally accessible in English.

### Documentation Commits

Format: `type(scope): description`

- `docs(adr):` - New ADR
- `docs(guardrails):` - Guardrails update
- `docs(runbook):` - New runbook
- `docs(memory):` - New memory
- `docs(readme):` - README update

---

## References

- [Tauri Documentation](https://tauri.app/v1/guides/)
- [Rust Book](https://doc.rust-lang.org/book/)
- [SvelteKit Docs](https://kit.svelte.dev/docs)
- [Environment Setup](../dev-tools/SETUP.md)
- [Development Standards](../dev-tools/DEVELOPMENT.md)

---

**Version:** 1.0
**Last updated:** 2026-03-17
