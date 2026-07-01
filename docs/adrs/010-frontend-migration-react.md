---
id: ADR-010
title: Frontend Migration from Svelte to React
type: adr
status: accepted
created: 2026-03-27
last_updated: 2026-06-30
author: Miguel Martins
language: pt
supersedes: []
tags: [frontend, migration, react, nextjs, tauri, architecture, ui]
---

## Contexto

O frontend atual utiliza Svelte 5 + SvelteKit com Svelte Stores para gerenciamento de estado. Embora a arquitetura seja sólida, foram identificados problemas que impactam o desenvolvimento:

**Problemas identificados:**
1. **Complexidade de navegação** - Sistema de guards e redirecionamentos complexo e difícil de manter
2. **Curva de aprendizado** - Svelte 5 (runes) é relativamente novo, menos documentação e exemplos
3. **Ecossistema menor** - Menos bibliotecas, componentes e ferramentas disponíveis
4. **Suporte de IA limitado** - Menos exemplos de código, menos familiaridade por LLMs
5. **Debugging desafiador** - Ferramentas de dev menos maduras que React
6. **Contribuidores** - Dificuldade em atrair desenvolvedores familiarizados com Svelte

**Cenários não atendidos:**
- Desenvolvedores novos precisam aprender Svelte 5 específico (runes)
- Debugging de reatividade complexa é difícil
- Menor comunidade para suporte
- Integração com ferramentas de terceiros é limitada

**Referências:**
- ADR-009: Flexible Navigation Architecture (problemas de navegação)
- OVERVIEW.md: Arquitetura atual (SvelteKit + Svelte Stores)
- GUARDRAILS.md: G-D01 (ADR para mudança arquitetural)

## Decisão

### 1. Nova Stack Frontend

**ANTES:**
```
Svelte 5 + SvelteKit + Svelte Stores + Scoped CSS
```

**DEPOIS:**
```
React 18 + Vite + Zustand + shadcn/ui + Tailwind CSS
```

### 2. Componentes da Nova Stack

| Componente | Tecnologia | Versão | Motivo |
|------------|-----------|--------|--------|
| Framework | React | 18.2+ | Popular, ecossistema massivo, IA-friendly |
| Build Tool | Vite | 5.0+ | Rápido, HMR, já usado no projeto |
| State | Zustand | 4.4+ | 1.1kb, similar a Svelte stores, TypeScript nativo |
| UI Library | shadcn/ui | latest | Componentes copiáveis, Tailwind nativo |
| Styling | Tailwind CSS | 3.4+ | Tokens Liquid Glass fáceis, zero runtime |
| Routing | React Router | 6.20+ | Padrão React, bem documentado |
| Icons | Lucide React | 0.300+ | Tree-shakable, consistente |

### 3. Arquitetura de Estado

**ANTES (Svelte Stores):**
```typescript
// stores/avatar.ts
const avatarStore = writable<AvatarState>({...});
export const selectedAvatar = derived(avatarStore, $s => $s.selectedAvatar);
```

**DEPOIS (Zustand):**
```typescript
// stores/avatar-store.ts
export const useAvatarStore = create<AvatarState>()(
  persist(
    (set, get) => ({
      avatars: [],
      selectedAvatar: null,
      create: async (request) => { /* ... */ },
      select: (avatar) => set({ selectedAvatar: avatar }),
    }),
    { name: 'continha-avatars' }
  )
);

// Hook derivado
export function useSelectedAvatar() {
  return useAvatarStore(state => state.selectedAvatar);
}
```

### 4. Estrutura de Arquivos

**ANTES (SvelteKit):**
```
src/
├── routes/
│   ├── +page.svelte
│   ├── welcome/+page.svelte
│   ├── launcher/+page.svelte
│   └── ...
├── lib/
│   ├── stores/
│   ├── components/
│   └── ...
```

**DEPOIS (React + Vite):**
```
src/
├── pages/                    # Rotas (React Router)
│   ├── Dashboard.tsx
│   ├── Welcome.tsx
│   ├── Profiles.tsx
│   └── ...
├── components/
│   ├── ui/                   # shadcn/ui customizado
│   │   ├── glass-card.tsx
│   │   ├── glass-button.tsx
│   │   └── ...
│   ├── domain/               # Componentes de negócio
│   └── layout/               # Layouts
├── stores/                   # Zustand stores
│   ├── avatar-store.ts
│   ├── planner-store.ts
│   └── app-store.ts
├── hooks/                    # Custom hooks
│   ├── use-avatar.ts
│   ├── use-planner.ts
│   └── ...
├── lib/
│   ├── tauri.ts              # Bridge Rust (INALTERADO)
│   ├── utils.ts
│   └── validations.ts
└── types/                    # TypeScript types
```

### 5. Preservação do Design System

**Liquid Glass mantido via Tailwind:**

```css
/* globals.css */
:root {
  --glass-bg: rgba(255, 255, 255, 0.03);
  --glass-bg-hover: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --glass-blur: blur(20px);
  --accent-violet: #7C3AED;
  --accent-teal: #14B8A6;
}

@layer components {
  .glass-card {
    @apply bg-[var(--glass-bg)] backdrop-blur-[20px] border border-[var(--glass-border)] rounded-2xl;
  }
}
```

### 6. Backend Inalterado

**MANTIDO 100%:**
```
src-tauri/                    # Rust backend (INALTERADO)
├── src/
│   ├── commands/             # Tauri commands (INALTERADO)
│   ├── models/               # Rust structs (INALTERADO)
│   ├── repositories/         # SQLite access (INALTERADO)
│   └── ...
├── Cargo.toml
└── tauri.conf.json          # Atualizar apenas frontendDist
```

**Única mudança no backend:**
```json
// tauri.conf.json
{
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"  // ← Vite React build (era ../build)
  }
}
```

### 7. Mapeamento de Rotas

| Rota Atual (Svelte) | Rota Nova (React) | Status |
|---------------------|-------------------|--------|
| `/welcome/+page.svelte` | `pages/Welcome.tsx` | Renomear |
| `/launcher/+page.svelte` | `pages/Profiles.tsx` | Renomear (ADR-009) |
| `/menu/+page.svelte` | `pages/Menu.tsx` | Renomear |
| `/planner-select/+page.svelte` | `pages/Planners.tsx` | Renomear (ADR-009) |
| `/wizard/create/+page.svelte` | `pages/WizardCreate.tsx` | Renomear |
| `/transactions/+page.svelte` | `pages/Transactions.tsx` | Renomear |
| `/` (root) | `pages/Dashboard.tsx` | Renomear |

## Alternativas Consideradas

### 1. Manter Svelte 5
- **Rejeitada:** Problemas de navegação persistem, curva de aprendizado alta
- **Contra:** Menor ecossistema, menos suporte de IA

### 2. Vue 3
- **Rejeitada:** Menos popular que React, menor familiaridade do time
- **Contra:** Menor comunidade, menos exemplos de código

### 3. Solid.js
- **Rejeitada:** Ecossistema muito pequeno, curva de aprendizado íngreme
- **Contra:** Poucas bibliotecas, difícil atrair contribuidores

### 4. React + Redux Toolkit
- **Rejeitada:** Bundle size muito maior (11kb+ vs 1.1kb Zustand)
- **Contra:** Boilerplate excessivo, overkill para este projeto

### 5. React + Jotai
- **Considerada:** Excelente para estados atômicos, 2.4kb
- **Rejeitada:** Conceito de "átomos" tem curva de aprendizado
- **Contra:** Zustand é mais similar a Svelte stores

### 6. React + Context API
- **Rejeitada:** Re-renders em cascata, boilerplate considerável
- **Contra:** Performance ruim em apps maiores, sem persistência nativa

## Consequências

### Positivas
- [OK] Stack mais popular e documentada
- [OK] Melhor DX (Developer Experience)
- [OK] Navegação simplificada (React Router)
- [OK] Melhor suporte de IA (mais exemplos, melhor familiaridade)
- [OK] Ecossistema massivo de bibliotecas
- [OK] Facilidade em atrair contribuidores
- [OK] Debugging mais fácil (React DevTools)
- [OK] Preservação do design Liquid Glass
- [OK] Backend Rust inalterado

### Trade-offs
- [WARN] Tempo de migração (~10-12 dias)
- [WARN] Bundle ligeiramente maior (React ~40kb vs Svelte ~2kb)
- [WARN] Curva de aprendizado inicial (se time não conhece React)
- [WARN] Perda de reatividade granular do Svelte

### Neutralizações
- **Bundle size:** Code splitting lazy loading, tree-shaking
- **Tempo de migração:** CLI commands (shadcn, Vite) aceleram setup
- **Curva de aprendizado:** React é mais popular, mais recursos disponíveis
- **Reatividade:** Zustand + selectors otimizam re-renders

## Implementação

### Fase 1: Setup e Fundação (Dia 1)
1. Criar branch `migrate/react`
2. Backup do projeto atual
3. Instalar React + Vite no projeto existente
4. Configurar tauri.conf.json para novo frontend
5. Testar build integrado

**CLI Commands:**
```bash
# Backup
cp -r continha continha-backup

# Setup React
npm create vite@latest . -- --template react-ts --force
npm install

# Configurar Tauri
# Atualizar tauri.conf.json: frontendDist = "../dist"
```

### Fase 2: shadcn/ui e Design System (Dia 2)
1. Inicializar shadcn/ui
2. Instalar componentes base (button, card, input, dialog, tabs, avatar)
3. Criar GlassCard, GlassButton, GlassInput customizados
4. Configurar Tailwind com tokens Liquid Glass
5. Testar componentes visualmente

**CLI Commands:**
```bash
# shadcn/ui
npx shadcn-ui@latest init --yes --defaults
npx shadcn-ui@latest add button card input dialog tabs avatar -y

# Dependências
npm install zustand react-router-dom clsx tailwind-merge lucide-react date-fns
```

### Fase 3: Stores - Zustand (Dia 3-4)
1. Migrar avatar-store (Svelte → Zustand)
2. Migrar planner-store
3. Migrar app-store (navigation state)
4. Implementar persistência localStorage
5. Testar integração Tauri (mock se necessário)

**Mapeamento:**
```typescript
// Svelte → Zustand
writable<T>() → create<T>()
derived<T>() → useStore(state => state.field)
$store → useStore()
```

### Fase 4: Páginas Core (Dia 5-7)
1. Welcome → Profiles → Menu
2. Planners → Wizard/Create
3. Implementar navegação protegida
4. Testar fluxo completo

**Mapeamento de Arquivos:**
```
src/routes/welcome/+page.svelte → src/pages/Welcome.tsx
src/routes/launcher/+page.svelte → src/pages/Profiles.tsx
src/routes/menu/+page.svelte → src/pages/Menu.tsx
src/routes/planner-select/+page.svelte → src/pages/Planners.tsx
src/routes/wizard/create/+page.svelte → src/pages/WizardCreate.tsx
```

### Fase 5: Features (Dia 8-9)
1. Dashboard com transações
2. CRUD Transações
3. CRUD Membros
4. Goals (Sinking Funds)
5. Multi-user (se necessário)

### Fase 6: Polish (Dia 10)
1. Animações CSS (sem Framer Motion)
2. Error boundaries
3. Loading states
4. Testes E2E
5. Performance audit

### Fase 7: Documentação (Dia 11-12)
1. Atualizar OVERVIEW.md (stack frontend)
2. Atualizar docs/GUARDRAILS.md (convenções React)
3. Criar runbook de migração
4. Atualizar CHANGELOG.md
5. Validar guardrails

## Validação

### Métricas de Sucesso
| Métrica | Antes (Svelte) | Alvo (React) |
|---------|---------------|--------------|
| Bundle size inicial | ~50kb | < 100kb |
| First Paint | < 1s | < 1s |
| Time to Interactive | < 3s | < 3s |
| Tempo de setup dev | 5 min | 5 min |
| Build time | 10s | 10s |
| Testes passando | 100% | 100% |

### Testes Necessários
- [ ] Fluxo completo: Welcome → Profiles → Menu → Planners → Dashboard
- [ ] Criar avatar + planner
- [ ] Navegação protegida funciona
- [ ] Persistência localStorage
- [ ] Integração Tauri commands
- [ ] Performance (Lighthouse)

### Guardrails a Validar
- [ ] G-Q01: Sem TODOs/FIXMEs
- [ ] G-Q02: TypeScript strict mode
- [ ] G-Q03: Error handling em IO
- [ ] G-Q04: Sem hardcoded values
- [ ] G-D01: ADR criado (este documento)

## Revisão Post-Implementação

### Checklist de Validação
- [ ] Todos os stores migrados para Zustand
- [ ] Todas as páginas migradas para React
- [ ] Design Liquid Glass preservado
- [ ] Backend Rust inalterado
- [ ] Tauri commands funcionando
- [ ] Navegação ADR-009 implementada
- [ ] Testes passando
- [ ] Documentação atualizada
- [ ] Guardrails validados
- [ ] CHANGELOG.md atualizado

### Documentos a Atualizar
- [ ] `docs/product/OVERVIEW.md` - Atualizar stack frontend
- [ ] `CHANGELOG.md` - Entrada para migracao (se existir)
- [ ] `docs/runbooks/frontend-migration.md` - Novo runbook (opcional)

## Referências

- [ADR-009](009-flexible-navigation-architecture.md) - Flexible Navigation Architecture
- [ADR-001](001-transaction-schema-and-engine.md) - Transaction Schema and Engine
- [GUARDRAILS.md](../GUARDRAILS.md) - G-D01 Architectural Change
- [OVERVIEW.md](../product/OVERVIEW.md) - Arquitetura atual

---

**Status:** Proposed
**Data:** 2026-03-27
**Autor:** Miguel Martins

**Notas de Revisão:**
ADR criado seguindo processo estrito de AI_INSTRUCTIONS.md. Migração de frontend é mudança arquitetural significativa que afeta toda a camada de apresentação. Backend Rust mantido 100% inalterado. Design Liquid Glass preservado via Tailwind CSS.

**Evolucao da Stack (Junho 2026):**
Durante a implementacao, a stack final divergiu do plano original por razoes de integracao com Tauri e roteamento:
- **Plano original:** React 18 + Vite + React Router
- **Stack final:** Next.js 16 (App Router) + React 19 + Tailwind 4 + Zustand 5

O Next.js App Router substituiu o React Router, e a versao do React foi atualizada para 19. O Vite permanece como build tool interna do Next.js (via Turbopack). A decisao arquitetural central (migrar de Svelte para React) foi mantida. Consulte ADR-011 para o racional completo da escolha por Next.js.
