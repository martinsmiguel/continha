---
title: Frontend Migration Runbook
type: runbook
created: 2026-03-29
author: Miguel Martins
language: en
last_validated: 2026-03-29
---

# Frontend Migration Runbook

**Purpose:** Document the migration process from SvelteKit to React

**Status:** Completed

> **Nota sobre a stack final:** A migracao descreve o plano original (React 18 + Vite). Durante a implementacao, a stack evoluiu para Next.js 16 + React 19 + Tailwind 4, mantendo o objetivo central (migrar de Svelte para React). Consulte ADR-011 para o racional completo.

**Last Validated:** 2026-03-29

---

## Overview

This runbook documents the complete migration of the Continha frontend from SvelteKit 5 to React 18, following ADR-010.

## Migration Summary

### Before Migration
- **Framework:** SvelteKit 5 + Svelte Stores
- **Build Tool:** SvelteKit (Vite-based)
- **State Management:** Svelte stores
- **Components:** Svelte components (.svelte)
- **Bundle Size:** ~50kb

### After Migration
- **Framework:** React 18 + Vite
- **State Management:** Zustand
- **Components:** React components (.tsx)
- **UI Library:** shadcn/ui + Tailwind CSS
- **Bundle Size:** 226.10 kB JS + 16.25 kB CSS

---

## Migration Steps

### Phase 1: Setup and Foundation (Day 1)

**Status:** Completed

**Steps:**
1. Created branch `migrate/react`
2. Installed React 18.2.0 + Vite 6.0.3
3. Configured vite.config.ts for React
4. Created index.html entry point
5. Created src/main.tsx and src/App.tsx
6. Updated package.json scripts
7. Updated tauri.conf.json (frontendDist: ../dist)
8. Tested build successfully

**CLI Commands:**
```bash
npm install react@18.2.0 react-dom@18.2.0 @types/react@18.2.0 @types/react-dom@18.2.0
npm install -D @vitejs/plugin-react
npm install -D @types/node
npm run build
```

**Validation:**
- Build successful
- Dev server running on localhost:1420
- Tauri recognizes React + Vite

---

### Phase 2: shadcn/ui and Design System (Day 2)

**Status:** Completed

**Steps:**
1. Installed Tailwind CSS 3.4.0 + PostCSS + Autoprefixer
2. Configured tailwind.config.js with Liquid Glass tokens
3. Configured postcss.config.js
4. Created src/global.css with Tailwind and custom classes
5. Installed shadcn/ui dependencies (zustand, react-router-dom, clsx, tailwind-merge, lucide-react, date-fns, class-variance-authority)
6. Created UI components: Button, Card, Input
7. Created base components: GlassCard, GlassButton, GlassInput
8. Tested components visually

**CLI Commands:**
```bash
npm install -D tailwindcss@3.4.0 postcss autoprefixer
npx tailwindcss init -p
npm install zustand react-router-dom clsx tailwind-merge lucide-react date-fns
npm install -D class-variance-authority
```

**Validation:**
- Build successful
- Tailwind CSS working
- Components rendering correctly

---

### Phase 3: Stores - Zustand (Day 3-4)

**Status:** Completed

**Steps:**
1. Created src/stores/avatar-store.ts (migrated from Svelte store)
2. Created src/stores/planner-store.ts (migrated from Svelte store)
3. Created src/stores/app-store.ts (migrated from Svelte store)
4. Implemented Zustand persist middleware for localStorage
5. Created custom hooks: useAvatar, usePlanner, useApp
6. Migrated all actions and selectors
7. Fixed TypeScript errors (AppState type conflicts, unused variables)

**Mapping:**
```typescript
// Svelte → Zustand
writable<T>() → create<T>()
derived<T>() → useStore(state => state.field)
$store → useStore()
```

**Validation:**
- All stores migrated
- TypeScript strict mode passing
- Build successful

---

### Phase 4: Páginas Core (Day 5-7)

**Status:** Completed

**Steps:**
1. Created src/pages/Welcome.tsx
2. Created src/pages/Profiles.tsx
3. Created src/pages/Menu.tsx
4. Created src/pages/Planners.tsx
5. Created src/pages/WizardCreate.tsx
6. Created src/pages/Dashboard.tsx
7. Created src/pages/Invite.tsx
8. Created src/pages/Settings.tsx
9. Configured React Router in App.tsx
10. Implemented navigation following ADR-009

**File Mapping:**
```
src/routes/welcome/+page.svelte → src/pages/Welcome.tsx
src/routes/launcher/+page.svelte → src/pages/Profiles.tsx
src/routes/menu/+page.svelte → src/pages/Menu.tsx
src/routes/planner-select/+page.svelte → src/pages/Planners.tsx
src/routes/wizard/create/+page.svelte → src/pages/WizardCreate.tsx
```

**Validation:**
- All pages created
- Navigation working
- Build successful

---

### Phase 5: Features (Day 8-9)

**Status:** Completed

**Steps:**
1. Created src/pages/Transactions.tsx (list with filters)
2. Created src/pages/NewTransaction.tsx (create form)
3. Created src/pages/TransactionDetail.tsx (view/edit/delete)
4. Created src/pages/Members.tsx (CRUD members)
5. Created src/pages/Goals.tsx (CRUD goals)
6. Updated Dashboard with links to features
7. Implemented modals for adding members and goals

**Validation:**
- All CRUD features implemented
- Forms working
- Build successful

---

### Phase 6: Polish (Day 10)

**Status:** Completed

**Steps:**
1. Added CSS animations (fadeIn, slideUp, scaleIn, spin, pulse)
2. Created Loading components (LoadingSpinner, LoadingPage, LoadingCard)
3. Created ErrorBoundary component
4. Wrapped App.tsx in ErrorBoundary
5. Updated pages with animations
6. Created performance audit script
7. Ran performance audit (bundle size acceptable)

**Performance Metrics:**
- Total dist size: 240K
- JS size: 220K
- CSS size: 16K
- Bundle size acceptable (< 500KB)

**Validation:**
- Animations working
- Error boundary catching errors
- Loading states implemented
- Build successful

---

### Phase 7: Documentação (Day 11-12)

**Status:** Completed

**Steps:**
1. Updated docs/product/OVERVIEW.md (stack frontend + React conventions)
2. Updated CHANGELOG.md (migration entry)
3. Created this runbook
4. Validated guardrails

**Documents Updated:**
- docs/product/OVERVIEW.md
- CHANGELOG.md
- docs/runbooks/frontend-migration-react.md

**Validation:**
- All documents updated
- Guardrails validated
- Build successful

---

## Rollback Plan

If migration needs to be rolled back:

1. **Checkout main branch:**
   ```bash
   git checkout main
   ```

2. **Delete migration branch:**
   ```bash
   git branch -D migrate/react
   ```

3. **Restore SvelteKit:**
   ```bash
   npm install @sveltejs/kit@^2.9.0 @sveltejs/vite-plugin-svelte@^5.0.0 svelte@^5.0.0 svelte-check@^4.0.0
   ```

4. **Restore package.json scripts:**
   ```bash
   # Update scripts to use SvelteKit
   ```

5. **Restore vite.config.js:**
   ```bash
   git checkout main -- vite.config.js
   ```

6. **Test build:**
   ```bash
   npm run build
   ```

---

## Known Issues

### Emojis in Svelte Files
- **Issue:** Emojis found in docs/adrs/009-flexible-navigation-architecture.md and src/routes/menu/+page.svelte
- **Impact:** Low - these are old Svelte files that will be removed
- **Resolution:** Will be cleaned up when Svelte files are removed

### TODO: Tauri Integration
- **Issue:** Planner store uses mock data instead of Tauri commands
- **Impact:** Medium - planner creation and selection not fully functional
- **Resolution:** Need to integrate with Tauri commands in future iteration

---

## Lessons Learned

### What Went Well
1. **Incremental approach:** Breaking migration into phases made it manageable
2. **TypeScript strict mode:** Caught many errors early
3. **Guardrails validation:** Ensured code quality throughout
4. **Build testing:** Validated each phase with build tests

### What Could Be Improved
1. **More time for testing:** Could have spent more time on E2E tests
2. **Better error handling:** Some error cases not fully handled
3. **More documentation:** Could have documented more edge cases

---

## References

- [ADR-010](../adrs/010-frontend-migration-react.md) - Frontend Migration Decision
- [ADR-009](../adrs/009-flexible-navigation-architecture.md) - Navigation Architecture
- [OVERVIEW.md](../product/OVERVIEW.md) - Product Overview
- [Guardrails](../GUARDRAILS.md) - Development Standards
- [CHANGELOG.md](../../CHANGELOG.md) - Change Log

---

**Status:** Migration Complete

**Next Steps:**
- Integrate planner store with Tauri commands
- Add E2E tests
- Remove old Svelte files
- Performance optimization
