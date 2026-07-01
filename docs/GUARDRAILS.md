---
title: Continha Guardrails
type: guardrails
created: 2026-03-17
author: Miguel Martins
language: en
last_updated: 2026-06-30
---

# Continha Guardrails

**Version:** 1.0
**Enforcement:** Manual + Automated

---

## Purpose

This document defines the **non-negotiable rules** of the Continha project.

Violating guardrails compromises:
1. **Security** - Malicious code can affect the system
2. **Architecture** - Fundamental decisions are violated
3. **Quality** - Minimum standards are not met

---

## Documentation Standards

### Frontmatter Format

All documentation files must include YAML frontmatter at the beginning:

```yaml
---
title: Document Title
type: [adr|guardrails|runbook|memory|ai-instructions|product-overview]
created: YYYY-MM-DD
author: Author Name
language: [en|pt|es|...]
last_updated: YYYY-MM-DD  # Optional
---
```

**Required fields:**
- `title`: Clear, descriptive title
- `type`: Document classification
- `created`: ISO 8601 date
- `author`: Primary author
- `language`: ISO 639-1 language code (content language)

**Note:** Frontmatter metadata is always in English. The `language` field indicates the content language.

### Language Strategy

| Document Type | Content Language | Reason |
|---------------|------------------|--------|
| README, Product Overview, Guardrails, Runbooks | English | Universal access, technical convention |
| AI Instructions | English | Consistency with technical docs |
| ADRs, Memories | Developer's native language | Rich context, nuanced decisions |

**Principle:** Documents describing *decisions* (ADRs, Memories) gain quality when written in the developer's native language. Documents describing *usage* (README, Overview) must be globally accessible. Metadata (frontmatter) is always in English.

---

## SECURITY GUARDRAILS (Level: Critical)

### G-S01: Secrets Never Versioned

**Rule:** API keys, passwords, tokens never in Git.

**Why:**
- Secrets in Git = permanent leak
- History doesn't delete secrets

**Validate:**
```bash
git log -p --all | grep -E "(sk-|api_key|password|secret)"
# Must return empty
```

**If violated:**
1. Immediate: git revert HEAD
2. Rotate leaked secret
3. git filter-branch (remove from history)

**Exception:** None

---

### G-S02: File Locking Mandatory

**Rule:** All access to .planner file must use OS file locking.

**Why:**
- Only one editor at a time
- Prevents data corruption

**Validate:**
```bash
# Check file locking usage in src-tauri/
grep -r "file.*lock\|flock\|lockf" src-tauri/src/ 2>/dev/null
```

**Exception:** None

---

## ARCHITECTURE GUARDRAILS (Level: High)

### G-A01: Core-First Development

**Rule:** Always implement Core before Shell.

**Order:**
1. Data models (Rust structs)
2. Business logic (Engine)
3. Repositories (database access)
4. Tauri commands
5. Interface (UI)

**Why:**
- Core must be testable independently of Shell
- Prevent business logic in UI

**Validate:**
```bash
# Check for complex logic in React components
grep -r "calculo\|validacao\|regra" src/components/*.tsx 2>/dev/null | wc -l
# Should be 0 (business logic belongs in src-tauri/src/engine/)
```

**Exception:** Only with justifying ADR

---

### G-A02: SQLite Offline-First

**Rule:** 100% offline. No external APIs.

**Why:**
- Total data sovereignty
- Single portable file (.planner)

**Validate:**
```bash
# Check for external HTTP calls in Rust backend
grep -r "reqwest\|http::" src-tauri/src/ 2>/dev/null | grep -v "tauri::http"
# Must return empty (except Tauri plugins)

# Check for external HTTP calls in frontend
grep -r "fetch\|axios" src/ 2>/dev/null | grep -v "api\/" | grep -v "tauri"
# Must return empty (only allowed for internal API routes)
```

**Exception:** Auto-update (only with explicit permission)

---

## QUALITY GUARDRAILS (Level: Medium)

### G-Q01: No TODOs or FIXMEs

**Rule:** Code does not contain TODO, FIXME, XXX, HACK.

**Why:**
- TODO = "I'll do later" = never done
- Accumulates technical debt

**Validate:**
```bash
# Manual review of PR diff for TODO/FIXME/XXX/HACK
```

**If found:**
1. Create issue describing improvement
2. Link issue in code: `// ISSUE-123: improve error`
3. Remove TODO

**Exception:** None

---

### G-Q02: TypeScript Strict Mode

**Rule:** TypeScript in strict mode. All functions typed.

**Why:**
- IDE helps with autocomplete
- Errors caught early
- More readable code

**Validate:**
```bash
# Check tsconfig.json
grep '"strict": true' tsconfig.json
# Must return match
```

**Exception:** 1-2 line functions (simple getters/setters)

---

### G-Q03: Error Handling in IO

**Rule:** All IO (database, filesystem) has error handling.

**Why:**
- Database can fail (locked, corrupted)
- Filesystem can fail (permission, disk full)

**Validate:**
```bash
# Rust: check Result/Option
grep -r "unwrap()\|expect(" src-tauri/src/ | wc -l
# Count should decrease over time
```

**Exception:** Tests (panic is acceptable)

---

### G-Q04: No Hardcoded Values

**Rule:** Configurations in files, not hardcoded.

**Why:**
- Change requires rebuild
- Config varies (locale, currency)

**Validate:**
```bash
grep -r "const.*=.*[0-9]\{3,\}" src-tauri/src/ | grep -v "test"
# Magic values should be in named constants
```

**Exception:** Example strings in logs/docs

---

## STYLE GUARDRAILS (Level: Low)

### G-STYLE-01: No Emojis

**Rule:** No emojis in code, technical docs, or scripts.

**Why:**
- Legacy terminals don't render
- Scripts fail silently
- Difficult for grep, sed, awk

**Validate:**
```bash
# Manual review for emoji characters in PR diff
```

**Substitutions:**

| With emoji | Without emoji |
|------------|---------------|
| OK Success | [OK] Success |
| Error | [FAIL] Error |
| Attention | [WARN] Attention |

**Exception:** Content in author's natural language

---

## DOCUMENTATION GUARDRAILS

### G-D01: ADR for Architectural Change

**Rule:** Architectural change requires ADR.

**When:**

| Change | ADR? |
|--------|------|
| Change state machine | Yes |
| Add new payment method | No |
| Technology switch | Yes |
| Add field to table | No |

**Validate:**
```bash
# PR that changes architecture must include docs/adrs/*.md
ls docs/adrs/*.md 2>/dev/null | wc -l
```

**Exception:** Obvious bug fix

---

### G-D02: Runbook Validated 3x

**Rule:** Runbook only exists after executing 3x.

**Why:**
- Theoretical runbook = lie
- Executing without testing misses steps

**Validate:**
```yaml
# docs/runbooks/*.md must have:
# last_validated: YYYY-MM-DD # Within 30 days
```

**Exception:** None

---

## PR CHECKLIST (Mandatory)

### PR Author (before submitting)

```
[ ] G-S01: No secrets in diff
[ ] G-Q01: No TODOs/FIXMEs in code
[ ] G-Q02: TypeScript strict mode
[ ] G-Q03: Error handling in IO
[ ] G-D01: ADR created if architectural change
[ ] CI passing
[ ] Manual guardrails validation reviewed
```

### PR Reviewer (before approving)

```
SECURITY (blocking):
[ ] G-S01 to G-S02 verified

ARCHITECTURE (blocking):
[ ] G-A01: Core-First development
[ ] G-A02: Offline-only

DOCUMENTATION (blocking):
[ ] G-D01: ADR if architectural change
[ ] G-D02: Runbook validated

QUALITY (blocking):
[ ] G-Q01: No TODOs/FIXMEs
[ ] G-Q02: TypeScript strict
[ ] G-Q03: Error handling in IO
[ ] G-Q04: No hardcoded values
```

---

## VIOLATIONS: ACTION FLOW

### Violation in PR

```
1. CI fails with specific message
2. Reviewer comments with correction
3. Author fixes and pushes
4. CI runs again -> merge
```

### Post-Merge Violation

```
1. GitHub Actions on main fails
2. Automatic issue created
3. Last commit reverted
4. Fix via separate PR
```

### Critical Violation (Security)

```
1. Secret versioned detected
2. Immediate:
   a) git revert HEAD
   b) Rotate leaked secret
   c) git filter-branch (remove from history)
3. Security issue created
4. Audit of who cloned
```

---

## EXCEPTIONS

### When to Ignore Guardrail

**Only:** Production emergency with approval from 2+ maintainers.

**Process:**
1. Issue describing emergency
2. 2 maintainers approve in writing
3. Merge without CI
4. Within 24h:
   - Fix violation
   - ADR if permanent change
   - Post-mortem if incident

**Never ignore:** G-S01 to G-S02 (Security) - no exception.

---

## REFERENCES

- ADR-000: Documentation Strategy
- [README.md](README.md): Documentation index
- [PRINCIPIOS-DE-TRABALHO.md](../user_refs/PRINCIPIOS-DE-TRABALHO.md): Working principles (pt)

---

## CHANGE HISTORY

| Date | Change | ADR |
|------|--------|-----|
| 2026-06-30 | Removed references to non-existent dev-tools scripts; updated G-A01/A02 validation patterns | ADR-011 |
| 2026-03-17 | Initial creation | - |
