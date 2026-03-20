---
title: Documentation Guide
type: guide
created: 2026-03-18
author: Miguel Martins
language: en
---

# Documentation Guide

**Version:** 1.0
**Purpose:** Standards for creating and maintaining project documentation

---

## 1. Principles

| Principle | Description |
|-----------|-------------|
| **DRY** | Don't Repeat Yourself - information in one place only |
| **Living Docs** | Documentation synchronized with code |
| **Audience First** | Write for who will use it |
| **Strategic Bilingual** | Native language for context, English for technical |

---

## 2. Language Decision Matrix

| Document Type | Language | Justification |
|---------------|----------|---------------|
| **ADRs** | [Native] Author's native language | Deliberative, trade-off discussions need natural expression |
| **Memory** | [Native] Author's native language | Lessons learned with cultural context |
| **Runbooks** | [EN] English | Execution commands - universal |
| **GUARDRAILS** | [EN] English | Technical rules - universal reference |
| **Specifications** | [EN] English | Technical precision - universal |
| **CHANGELOG** | [EN] English | Keep a Changelog standard |
| **README** | [EN] English | Global first impression |
| **Code + Comments** | [EN] English | Industry standard |

### Simple Rule

```javascript
if (type === ADR || type === MEMORY) {
  // Didactic/deliberative material
  language = author_native_language;
} else {
  // Technical/operational material
  language = ENGLISH;
}
```

---

## 3. YAML Metadata (Frontmatter)

Required for all documents:

```yaml
---
title: Title in English        # Always English in metadata
type: [adr|guardrails|spec|runbook|memory|guide]
created: YYYY-MM-DD
author: Full Name
language: [pt|en|es|zh|...]     # ISO 639-1 code of CONTENT language
status: [draft|review|accepted|deprecated]
tags: [optional, tags]           # Optional
---
```

---

## 4. File Naming Conventions

### ADRs
```
docs/adrs/
├── 000-template.md
├── 001-descriptive-name.md
└── 002-another-decision.md
```

### Runbooks
```
docs/runbooks/
├── database-backup.md
├── deployment-procedure.md
└── incident-response.md
```

### Specifications
```
docs/product/
├── rollover-calculation-spec.md
├── transaction-engine-spec.md
└── api-contracts-spec.md
```

### Memory
```
docs/memory/
├── 2026-03-18-why-removed-algorithm-x.md
├── 2026-03-20-postmortem-database-incident.md
└── 2026-04-01-migration-sqlite-lessons.md
```

**General Rule:** kebab-case in English for all filenames

---

## 5. Conventional Commits

```bash
# Short title (max 72 characters)
type(scope): description in english

# Examples
feat(core): implement monthly rollover calculation
fix(db): resolve connection leak in transaction repo
refactor(api): extract validation to separate module
docs(adr): add migration strategy decision
test(core): add edge cases for date validation
```

**Important:**
- Technical details go in **CHANGELOG.md**, not commit
- If ADR exists, mention in CHANGELOG (e.g., "**ADR-001:** ...")
- Never duplicate information between commit and CHANGELOG

---

## 6. CHANGELOG Structure

```markdown
## [Unreleased]

### Added
- **ADR-001:** Feature Architecture (if applicable)
- Specific implementation details
- More details...

### Fixed
- Bug description

### Changed
- Behavior change description

### AI Collaboration (when applicable)
- **Model:** [Auto-identified from system]
- **Date:** YYYY-MM-DD
- **Mode:** [Pair Programming | Assisted | Review]
- **Scope:** Brief description
```

---

## 7. Document Templates

### ADR (Author's Native Language)

```markdown
---
title: Decision Title
type: adr
created: 2026-03-18
author: Author Name
language: pt
status: accepted
---

## Context
Why do we need to decide this?

## Decision
What did we decide to do?

## Consequences

### Positive
- ...

### Negative
- ...

## Alternatives Considered
Why did we reject other options?
```

### GUARDRAILS (English)

```markdown
---
title: Security Guardrails
type: guardrails
created: 2026-03-18
author: Author Name
language: en
---

## G-XXX: Rule Name

**Rule:** Description here

**Why:** Explanation

**Validate:**
```bash
command to validate
```
```

---

## 8. Quality Checklist

Before finalizing any document:

- [ ] YAML frontmatter complete
- [ ] Language follows decision matrix
- [ ] Descriptive title (max 72 chars if for commit)
- [ ] No duplication with other docs
- [ ] Links work (verify with validate-docs.sh)
- [ ] No TODOs/FIXMEs in final text
- [ ] ADR created if architectural change
- [ ] CHANGELOG updated if significant change

---

## 9. Examples by Team

### Brazilian Team
- ADR-001: Português (architectural discussion)
- Memory-2026-03-18: Português (lessons learned)
- Runbook-database-backup: Inglês (execution commands)
- Guardrails: Inglês (universal rules)

### Indian Team
- ADR-002: Hindi/English as needed
- Memory: Hindi (local context)
- Runbook-deployment: Inglês (kubectl commands, etc.)
- Specs: Inglês (API contracts)

### Spanish Team
- ADR-003: Español
- Memory: Español
- Runbook-ci-cd: Inglês (technical commands)
- Guardrails: Inglês (universal reference)

---

## 10. References

- [Keep a Changelog](https://keepachangelog.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [ISO 639-1 Language Codes](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes)

---

**Version:** 1.0
**Last Updated:** 2026-03-18
