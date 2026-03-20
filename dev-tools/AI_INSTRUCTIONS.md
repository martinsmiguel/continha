---
title: AI Instructions
type: ai-instructions
created: 2026-03-17
author: Miguel Martins
language: en
last_updated: 2026-03-20
---

# AI Instructions

**Version:** 1.0
**Purpose:** Standardized workflow for AI implementations

---

## How to Use This Document

When asked to implement something, precede the prompt with:
```
@dev-tools/AI_INSTRUCTIONS.md [your request]
```

Example:
```
@dev-tools/AI_INSTRUCTIONS.md implement the SQLite schema for transactions
```

---

## PHASE 1: BEFORE Implementing (Mandatory)

### 1.1 Context Reading

**Always read in this order:**

1. [ ] `docs/product/OVERVIEW.md` - Understand domain and business rules
2. [ ] `docs/adrs/*.md` relevant to scope - Architecture decisions
3. [ ] Existing related code - Established patterns

**Ask if necessary:** If context is insufficient, ask before proceeding.

### 1.2 Guardrails Validation

**Read `docs/GUARDRAILS.md` and identify applicable:**

| Guardrail | Verify |
|-----------|--------|
| G-S01 | Secrets not versioned? |
| G-S02 | File locking needed? |
| G-A01 | Core-First order being followed? |
| G-A02 | Offline-only (no external APIs)? |
| G-Q01 | No TODOs/FIXMEs in final code? |
| G-Q02 | TypeScript strict mode? |
| G-Q03 | Error handling in IO? |
| G-Q04 | No hardcoded values? |

**[WARN] VIOLATION = REWORK:** If guardrails are violated, the entire implementation must be redone.

### 1.3 Process Understanding

**Read `dev-tools/DEVELOPMENT.md`:**

- [ ] Confirm Core-First order (Models -> Logic -> Repositories -> Commands -> UI)
- [ ] Check naming conventions (Rust: snake_case, TS: camelCase)
- [ ] Understand when to create branch vs direct commit

### 1.4 ADR-First for New Implementations

**[WARN] CRITICAL: ADR BEFORE CODE**

For **new implementations** involving new structures, architectural flows, or decisions affecting multiple modules, the ADR must exist **BEFORE** implementing code:

**When to create/update ADR:**
- [ ] New feature with undocumented architecture
- [ ] Flow change affecting multiple modules
- [ ] Important technical design decision

**ADR-First Process:**
1. **Create/update ADR** in `docs/adrs/` following numbered pattern (e.g., `1-new-feature-architecture.md`)
2. **Document:**
   - Problem/Context
   - Alternatives considered
   - Proposed solution
   - Expected consequences
3. **Code implements exactly** what the ADR proposes
4. **Nothing outside ADR:** Every important decision must be documented

**Cases that DON'T need ADR:**
- Simple bug fixes (one or two functions changed)
- Isolated refactors (no architecture change)
- Small UI corrections

**Not applicable:** If working from existing ADR that covers scope, validate alignment instead of creating new.

---

## PHASE 2: DURING Implementation

### 2.1 Core-First Order (Mandatory)

**Always implement in this order:**

```
1. Data models (Rust structs)
2. Business logic (Engine/Domain)
3. Repositories (database access)
4. Tauri commands (API)
5. Interface (UI) - only if explicitly requested
```

**ADR Contract:** Each implemented file/module must be traceable to ADR:
- Proposed architecture -> Folder structure
- Documented flow -> Function implementations
- Decisions -> Code comments explaining "why"
- Nothing outside ADR: If discovering something undocumented, stop and update ADR before continuing

**Never:** Start with UI, mix business logic in interface.

### 2.2 Quality Checkpoints

**Validate each created file:**

- [ ] **No TODOs/FIXMEs:** Delivered code must be complete
- [ ] **TypeScript Strict:** All functions typed, strict mode active
- [ ] **Error Handling:** All IO (database, filesystem) with error handling
- [ ] **No Hardcoded:** Magic values in named constants
- [ ] **No Emojis:** Code and technical documentation without emojis

### 2.3 Code Conventions

**Rust (Backend):**
- Types/Traits/Enums: PascalCase
- Functions/Variables/Modules: snake_case
- Constants: SCREAMING_SNAKE_CASE

**TypeScript/Svelte (Frontend):**
- Classes/Interfaces/Types/Enums: PascalCase
- Functions/Variables: camelCase
- Constants: SCREAMING_SNAKE_CASE

**Files:**
- General: kebab-case
- Svelte components: PascalCase.svelte
- Rust: snake_case.rs

---

## PHASE 3: AFTER Implementation

### 3.0 ADR <-> Code Alignment

**[WARN] CRITICAL: Documentation always synchronized with code**

Before any validation, check if code and documentation are aligned:

**Alignment Validation:**
1. [ ] **Check Completeness:** Does ADR cover everything implemented?
   - Is each new file/module described in ADR?
   - Does each important decision have explanation in ADR?
   - If not: STOP here, update ADR

2. [ ] **Check Inversion:** Is there anything in code not in ADR?
   - Undocumented architecture changes?
   - Altered flows differing from proposal?
   - If yes: STOP here, update ADR before continuing

3. [ ] **Post-Implementation ADR Review:**
   - [ ] Do predicted consequences still make sense?
   - [ ] Were there gaps discovered during implementation?
   - [ ] Update ADR to reflect learnings
   - [ ] Code comments should reference ADR sections when relevant

**If misalignment discovered:** Code ≠ ADR = Critical violation
- Option 1: Change code to align with ADR (if ADR is correct)
- Option 2: Update ADR and review code (if decision changed)
- Never accept misalignment

### 3.0.1 Living Documentation - Document Ecosystem

**[WARN] ADR is just ONE document. Check ALL affected documentation**

Project documentation is a **living ecosystem** that must always be synchronized with code. It's not just ADR that may need updating. Analyze if other documents also require changes:

**1. Memory (Preserved Knowhow)**
- [ ] Is something being discontinued/removed from code?
   - If yes: Transfer important knowhow to `docs/memory/` before deleting
   - Example: "Why did we remove algorithm X? What was the lesson learned?"
- [ ] Were there important discoveries during implementation?
   - Register in `/memories/repo/` for future reference

**2. Runbooks (Operational Procedures)**
- [ ] Does implementation affect operational flows?
   - New command? New initialization flow? Migration change?
   - Create or update corresponding runbook in `docs/runbooks/`
- [ ] Are there manual steps others will need to execute?

**3. Product Overview**
- [ ] Does feature/change alter user-visible behavior?
   - Update `docs/product/OVERVIEW.md` to reflect new vision
   - Example: If transaction behavior changes, OVERVIEW description changes
- [ ] Were new constraints or limitations discovered?
   - Document in OVERVIEW

**4. CHANGELOG.md**
- [ ] Is change significant enough to appear in CHANGELOG?
   - New features: always
   - Important bug fixes: yes
   - Refactors: only if affects usability
   - Documentation: not needed

**5. Internal Technical Documentation**
- [ ] Were new patterns established?
   - Create mini-docs in `dev-tools/` if necessary
- [ ] Did conventions change?
   - Update `dev-tools/DEVELOPMENT.md`

**Process:**
1. After implementing, analyze: "What documentation was affected by this change?"
2. For each affected document, decide: update, create new, or preserve in memory
3. **Never leave documentation misaligned** - every document mentioned above that is relevant to scope must be updated

**Example of Cascade Impact:**
```
Implementation: New rollover algorithm
Affects:
- ADR-X (implementation pattern)
- OVERVIEW.md (user behavior changes)
- DEVELOPMENT.md (new test patterns)
- CHANGELOG.md (new feature)
- Deployment runbook (new validation step?)
- Memory (why did we discontinue old algorithm?)
```

### 3.1 Mandatory Validation

**Before delivering:**

1. [ ] Run `./dev-tools/scripts/validate-guardrails.sh` (if exists)
2. [ ] Verify code compiles without errors
3. [ ] Verify tests pass (if any exist)
4. [ ] Review if CHANGELOG.md needs updating

**If there are violations:** Fix before finalizing.

### 3.2 Commit Preparation

**Commit message:**

```
type(scope): description in English
```

**Rules:**
- One work unit = one commit
- Description explainable in 10 seconds
- No long explanations in body
- In English
- **Maximum 72 characters in title**

**IMPORTANT:**
- Technical details and context go in **CHANGELOG.md**, not in commit
- If there is ADR, mention in CHANGELOG (e.g., "**ADR-001:** ...")
- Never duplicate information between commit and CHANGELOG

**Valid examples:**
```bash
feat(core): implement monthly rollover calculation
fix(db): resolve connection leak in transaction repo
refactor(api): extract validation to separate module
docs(setup): add troubleshooting for port conflicts
test(core): add edge cases for date validation
```

### 3.3 Delivery

**Present:**
1. Summary of what was implemented
2. Created/modified files
3. CHANGELOG.md updated (if applicable)
4. Next steps (if any)

**Note:** Commit message is defined in section 3.2 (short title only).

---

## Final Checklist

Before considering task complete:

**Documentation:**
- [ ] **ADR:** Created/updated before implementation (if applicable)
- [ ] **ADR <-> Code Alignment:** 100% aligned, no gaps
- [ ] **Document Ecosystem Reviewed:**
   - [ ] Memory: Knowhow preserved before removing code?
   - [ ] Runbooks: Affected by operational changes?
   - [ ] Product Overview: User-visible behavior changes?
   - [ ] CHANGELOG.md: Significant change deserves entry?
   - [ ] Internal Technical Docs: New patterns or changed conventions?
- [ ] **ADR reviewed post-implementation** and updated if necessary

**Code and Quality:**
- [ ] Context read (OVERVIEW, ADRs)
- [ ] Guardrails validated (no violations)
- [ ] Core-First order followed
- [ ] Code without TODOs/FIXMEs
- [ ] TypeScript strict mode
- [ ] Error handling in IO
- [ ] Guardrails validation passed
- [ ] Commit message simple (short title, max 72 chars)

---

## Usage Examples

### Example 1: New Feature (ADR-First)

**Prompt:**
```
@dev-tools/AI_INSTRUCTIONS.md implement the SQLite schema for transactions
```

**AI Process:**
1. Read OVERVIEW.md to understand transactions
2. Check existing ADRs about databases
3. [WARN] **Create ADR:** `docs/adrs/3-transaction-schema-design.md`
   - Document: problem, alternatives, proposed solution, table structure
4. Validate guardrails (G-A01, G-Q03)
5. Implement code exactly according to ADR: models -> repositories -> commands
6. **Validate ADR <-> Code Alignment:**
   - Is each table described in ADR?
   - Is each access function documented?
   - Nothing outside ADR?
7. Review ADR if gaps discovered post-implementation
8. Validate: ./dev-tools/scripts/validate-guardrails.sh
9. **Deliver:**
   - **Commit:** `feat(db): create transaction schema and engine`
   - **CHANGELOG:** Add "Added" section with:
     - **ADR-001:** Transaction Schema and Engine Architecture
     - Implementation details
     - **AI Collaboration** (if applicable):
       - Model: Claude 3.7 Sonnet
       - Mode: Pair Programming
       - Context: Phase 1 Implementation

### Example 2: Bug Fix

**Prompt:**
```
@dev-tools/AI_INSTRUCTIONS.md fix the memory leak in the parser
```

**AI Process:**
1. Read existing parser code
2. Validate guardrails (G-Q03 error handling)
3. Implement fix
4. Validate
5. **Deliver:**
   - **Commit:** `fix(core): resolve memory leak in transaction parser`
   - **CHANGELOG:** Add "Fixed" section with bug description
   - **AI Collaboration** (if applicable): model used details

### Example 3: Refactor

**Prompt:**
```
@dev-tools/AI_INSTRUCTIONS.md refactor the transaction repository
```

**AI Process:**
1. Analyze current code
2. Validate guardrails (G-A01 Core-First, G-Q04 no hardcoded)
3. Refactor maintaining behavior
4. Validate tests still pass
5. **Deliver:**
   - **Commit:** `refactor(db): simplify transaction repository structure`
   - **CHANGELOG:** Add "Changed" section (if relevant to users)

---

## References

- [GUARDRAILS.md](../GUARDRAILS.md) - Non-negotiable rules
- [DEVELOPMENT.md](DEVELOPMENT.md) - Workflow
- [../product/OVERVIEW.md](../product/OVERVIEW.md) - Product vision
- [../adrs/](../adrs/) - Architecture decisions

---

## Change History

| Date | Change |
|------|--------|
| 2026-03-17 | Initial creation |
| 2026-03-20 | Translated to English |
