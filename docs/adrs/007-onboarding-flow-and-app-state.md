---
id: ADR-007
title: Onboarding Flow and App State Management
status: superseded
created: 2026-03-21
last_updated: 2026-06-30
author: Miguel Martins
language: pt
supersedes: []
superseded_by: [ADR-009]
tags: [onboarding, navigation, state-management, ux]
---

## Contexto

O Continha precisa de um fluxo de inicialização obrigatória que garanta que o usuário tenha um avatar e um planner antes de acessar o dashboard. Sem isso, o app ficaria em estado inconsistente.

**Problemas identificados:**
1. Usuário pode abrir o app sem ter nenhum avatar criado
2. Usuário pode navegar para dashboard sem ter planner selecionado
3. Fluxo atual não guia o usuário na primeira utilização
4. Não há validação de pré-requisitos nas rotas

**Referências:**
- VS Code: Tela Welcome com "Open Folder" quando não há projeto
- Microsoft Office: Tela inicial com templates e "Blank document"
- Jogos (Minecraft): Seleção obrigatória de mundo antes de jogar

## Decisão

### 1. Estados da Aplicação

Aplicativo tem 4 estados distintos baseados em existência/selected de avatar e planner:

```
FIRST_LAUNCH    → Nenhum avatar existe (app zerado)
NEEDS_AVATAR    → Avatares existem, mas nenhum selecionado
NEEDS_PLANNER   → Avatar selecionado, mas nenhum planner
READY          → Avatar + Planner selecionados (estado normal)
```

**Máquina de Estados:**

```
┌─────────────┐
│ FIRST_LAUNCH│
└──────┬──────┘
       │ (cria primeiro avatar)
       ▼
┌─────────────┐
│NEEDS_PLANNER│
└──────┬──────┘
       │ (cria primeiro planner)
       ▼
┌─────────────┐
│    READY    │
└─────────────┘
       │
       │ (logout avatar)
       ▼
┌─────────────┐
│ NEEDS_AVATAR│
└──────┬──────┘
       │ (seleciona avatar)
       └────────► NEEDS_PLANNER (se avatar não tem planners)
```

### 2. Sistema de Guards (Proteção de Rotas)

Cada estado só permite acesso a rotas específicas:

| Estado | Rotas Permitidas | Redirecionamento |
|--------|------------------|------------------|
| FIRST_LAUNCH | /welcome, /onboarding/* | Qualquer outra → /welcome |
| NEEDS_AVATAR | /launcher, /onboarding/avatar | Qualquer outra → /launcher |
| NEEDS_PLANNER | /planner-select, /onboarding/planner | Qualquer outra → /planner-select |
| READY | Todas exceto onboarding | /welcome, /launcher, /planner-select → / |

**Implementação:**
- Guard executa em `+layout.svelte` (root layout)
- Verifica estado atual antes de cada navegação
- Redireciona automaticamente se necessário

### 3. Fluxo de Telas

**Cenário 1: Primeira vez (FIRST_LAUNCH)**

```
1. Usuário abre app
2. → /welcome (boas-vindas)
3.   → Clica "Começar"
4.   → /onboarding/avatar (criar avatar obrigatório)
5.     → Preenche nome, clica "Criar"
6.     → /onboarding/planner (criar planner obrigatório)
7.       → Preenche nome, clica "Criar"
8.       → / (dashboard pronto para uso)
```

**Cenário 2: Já tem avatares (NEEDS_AVATAR)**

```
1. Usuário abre app
2. → /launcher (seleção de avatar)
3.   → Seleciona avatar existente OU cria novo
4.   → Se avatar tem planners: vai para /planner-select
5.   → Se avatar não tem planners: vai para /onboarding/planner
```

**Cenário 3: Avatar selecionado sem planner (NEEDS_PLANNER)**

```
1. Usuário abre app
2. → /planner-select (lista planners do avatar)
3.   → Seleciona planner existente OU cria novo
4.   → Se cria novo: /onboarding/planner
5.   → Após criar/selecionar: / (dashboard)
```

**Cenário 4: Uso normal (READY)**

```
1. Usuário abre app
2. → / (dashboard direto)
3. → Pode navegar normalmente entre todas as telas
```

### 4. Telas de Onboarding

**4.1 /welcome - Tela de Boas-Vindas**
- **Objetivo:** Primeira impressão, introdução ao app
- **Conteúdo:**
  - Logo animado do Continha
  - Tagline: "Gestão financeira colaborativa, offline"
  - Brief description (2-3 bullets dos benefícios)
  - Botão principal "Começar" (único CTA)
  - Link secundário "Importar arquivo .planner existente"
- **Layout:** Centralizado, minimalista, gradiente suave
- **Ações:**
  - "Começar" → /onboarding/avatar
  - "Importar" → Dialog de importação

**4.2 /onboarding/avatar - Primeiro Avatar**
- **Objetivo:** Criar avatar obrigatório
- **Conteúdo:**
  - Título: "Quem vai usar o Continha?"
  - Formulário:
    - Nome (obrigatório, validação em tempo real)
    - Email (opcional)
    - Cor do avatar (pre-selecionada aleatoriamente, trocável)
    - Foto (opcional, upload)
  - Preview do avatar em tempo real
  - Botão "Criar Perfil" (desabilitado sem nome)
  - Helper text: "Você pode criar mais perfis depois"
- **Validações:**
  - Nome não pode ser vazio
  - Nome mínimo 2 caracteres
  - Email opcional mas validado se preenchido
- **Ações:**
  - "Criar Perfil" → Cria avatar → /onboarding/planner

**4.3 /onboarding/planner - Primeiro Planner**
- **Objetivo:** Criar planner obrigatório
- **Conteúdo:**
  - Título: "Crie seu primeiro planner"
  - Subtítulo: "Um arquivo para organizar suas finanças"
  - Formulário:
    - Nome do planner (obrigatório)
    - Preview do nome do arquivo: "{nome}.planner"
  - Botão "Criar Planner"
  - Info box: "Dica: Crie planners separados para grupos diferentes"
- **Validações:**
  - Nome não pode ser vazio
  - Nome mínimo 2 caracteres
  - Nome sanitizado para filename
- **Ações:**
  - "Criar Planner" → Cria planner → / (dashboard)

### 5. Componentes Específicos

**OnboardingProgress**
- Indicador visual de etapas (1/2, 2/2)
- Aparece em /onboarding/avatar e /onboarding/planner
- Navegação via botões "Voltar" e "Avançar"

**FirstTimeIndicator**
- Badge discreto "Primeira vez" na launcher
- Aparece apenas quando FIRST_LAUNCH
- Remove após completar onboarding

**CreateAvatarForm**
- Formulário completo com validação
- Preview em tempo real
- Color picker customizado

**CreatePlannerForm**
- Formulário simples
- Preview do filename
- Validação de nome único por avatar

### 6. Store de Estado da App

```typescript
// src/lib/stores/app.ts
export type AppState = 
  | 'FIRST_LAUNCH' 
  | 'NEEDS_AVATAR' 
  | 'NEEDS_PLANNER' 
  | 'READY';

export const appState: Readable<AppState> = derived(
  [avatarStore, plannerStore],
  ([$avatar, $planner]) => {
    if ($avatar.avatars.length === 0) return 'FIRST_LAUNCH';
    if (!$avatar.selectedAvatar) return 'NEEDS_AVATAR';
    if (!$planner.selectedPlanner) return 'NEEDS_PLANNER';
    return 'READY';
  }
);

export const isOnboardingComplete: Readable<boolean> = derived(
  appState,
  $state => $state === 'READY'
);
```

### 7. Estrutura de Rotas

```
src/routes/
├── +layout.svelte          # Guard de navegação global
├── welcome/
│   └── +page.svelte        # Tela de boas-vindas
├── onboarding/
│   ├── +layout.svelte      # Layout compartilhado do onboarding
│   ├── avatar/
│   │   └── +page.svelte    # Criar primeiro avatar
│   └── planner/
│       └── +page.svelte    # Criar primeiro planner
├── launcher/
│   └── +page.svelte        # Seleção de avatar (existente)
├── planner-select/
│   └── +page.svelte        # Seleção de planner (existente)
└── +page.svelte            # Dashboard (exige READY)
```

### 8. Guard de Navegação

```typescript
// src/lib/navigation/guards.ts
export function enforceAppState(
  currentState: AppState,
  targetPath: string
): string | null {
  const publicRoutes = ['/welcome', '/onboarding'];
  
  // Rotas públicas são sempre permitidas
  if (publicRoutes.some(route => targetPath.startsWith(route))) {
    return null;
  }
  
  switch (currentState) {
    case 'FIRST_LAUNCH':
      return targetPath === '/welcome' ? null : '/welcome';
      
    case 'NEEDS_AVATAR':
      return targetPath === '/launcher' ? null : '/launcher';
      
    case 'NEEDS_PLANNER':
      return targetPath === '/planner-select' ? null : '/planner-select';
      
    case 'READY':
      // Bloqueia rotas de onboarding em uso normal
      if (targetPath === '/welcome') return '/';
      if (targetPath === '/launcher') return '/';
      if (targetPath === '/planner-select') return '/';
      return null;
      
    default:
      return '/welcome';
  }
}
```

## Consequências

### Positivas
- Fluxo guiado impede estado inconsistente
- Primeira experiência melhorada (onboarding progressivo)
- Validação em tempo real evita erros
- Facilita testes (estados bem definidos)
- Analogia com jogos/IDEs é familiar para usuários

### Trade-offs
- Usuário não pode "pular" onboarding
- Mais complexidade no router/guards
- Telas adicionais na primeira execução
- Requer persistência de estado de navegação

## Alternativas Consideradas

### Modal de Onboarding
- **Rejeitada:** Modais podem ser fechadas, não garantem completion
- **Onboarding:** Fluxo obrigatório em rotas dedicadas

### Setup Wizard (todos em uma página)
- **Rejeitada:** Muitos camários sobrecarregam usuário
- **Onboarding:** Divisão em etapas reduz carga cognitiva

### Permissão flexível (pode usar sem planner)
- **Rejeitada:** Dashboard sem dados é confuso
- **Onboarding:** Força criação mínima para estado válido

## Referências

- [ADR-010](./010-frontend-migration-react.md) - Migracao para React
- [VS Code Welcome Page](https://code.visualstudio.com/docs/getstarted/userinterface)
- [Apple Human Interface Guidelines - Onboarding](https://developer.apple.com/design/human-interface-guidelines/patterns)
- [GUARDRAILS.md](../GUARDRAILS.md) - G-A01 Core-First

---

**Status:** Accepted
**Criado:** 2026-03-21
**Atualizado:** 2026-03-21
