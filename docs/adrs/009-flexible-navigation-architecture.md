---
id: ADR-009
title: Flexible Navigation Architecture - "Jornada Fluida"
type: adr
status: accepted
created: 2026-03-23
author: Miguel Martins
language: pt-br
supersedes: [007-onboarding-flow-and-app-state]
tags: [navigation, ux, state-machine, onboarding, architecture]
---

## Contexto

O fluxo de navegacao atual e rigido e forca o usuario a seguir um caminho linear obrigatorio:

**Problemas identificados:**
1. Usuario e obrigado a criar perfil + planner sequencialmente
2. Nao ha opcao de participar de planner existente sem criar um proprio
3. Guards obrigatorios impedem navegacao livre (FIRST_LAUNCH → NEEDS_AVATAR → NEEDS_PLANNER → READY)
4. Usuario se sente "preso" nos wizards sem opcao de sair
5. Falta flexibilidade para casos de uso reais (ex: recebeu convite, quer so participar)

**Cenarios nao atendidos:**
- Usuario quer participar de planner do parceiro sem criar um proprio
- Usuario quer explorar o app antes de criar dados
- Usuario quer voltar ao menu a qualquer momento
- Usuario quer pular a criacao de planner no onboarding

**Referencias:**
- Notion: Onboarding progressivo com escape disponivel
- Figma: Menu central "hub" com multiplas entradas
- Nubank: Liberdade de navegacao apos login
- Padrao "Wizard opcional" com botao "Pular" e "Voltar"

## Decisao

### 1. Nova Arquitetura de Estados

**ANTES:** Estados obrigatorios sequenciais
```
FIRST_LAUNCH → NEEDS_AVATAR → NEEDS_PLANNER → READY
(bloqueia) (bloqueia) (bloqueia) (libera)
```

**DEPOIS:** Estados contextuais flexiveis
```
ENTERING → MENU → { WIZARD | PROFILES | PLANNERS | INVITE | SETTINGS | DASHBOARD }
↑_________| (opcional) (opcional) (opcional) (novo) (opcional) (se dados)
```

**Mudancas principais:**
- [OK] Remover bloqueios obrigatorios entre estados
- [OK] Permitir READY mesmo sem planner (modo "so participar")
- [OK] Menu central sempre acessivel
- [OK] Botao "Voltar ao Menu" em todas as telas

### 2. Estrutura de Navegacao - "Hub e Spokes"

#### Tela Inicial (/)
- **Entrada unica:** Botao "ENTRAR" (nao "COMECAR")
- **Subtitulo:** "Planejador financeiro pessoal e colaborativo"
- **Acao secundaria:** "Importar arquivo .planner"
- **Sem escolhas:** Apenas um caminho

#### Menu Central (/menu) - O Hub
- **Titulo personalizado:** "Bem-vindo, {nome}!"
- **4 opcoes principais:**

| Opcao | Icone | Descricao | Destino |
|-------|-------|-----------|---------|
| Criar Novo Planejador | [ADD] | Cria perfil + planner | /wizard/create |
| Meus Perfis | [USER] | Acessa perfis existentes | /profiles |
| Participar de Convite | [INFO] | Aceita convite de outro | /invite |
| Configuracoes | [INFO] | Preferencias do app | /settings |

#### Acesso Rapido
- Lista de ultimos planners acessados (se houver)
- Botao "Continuar com [Planner]" direto para dashboard

### 3. Fluxo Wizard Desacoplado (/wizard/create)

**Passo 1: Criar Perfil (Obrigatorio)**
- Form: nome, email, cor
- Acoes: [Voltar ao Menu] [Continuar]
- Auto-seleciona perfil apos criacao

**Passo 2: Criar Planner (Opcional)**
- Form: nome do planner
- **NOVO:** Botao "Pular por enquanto →"
- **NOVO:** Se pular, volta para Menu
- Se criar, vai para Dashboard

**Permissoes para pular:**
- [OK] Sempre permitido
- [OK] Mensagem: "Voce pode criar um planner depois em 'Meus Perfis'"

### 4. Novas Rotas

| Rota | Tipo | Descricao |
|------|------|-----------|
| `/` | Modificada | Tela inicial simplificada |
| `/menu` | **Nova** | Menu central (hub) |
| `/wizard/create` | **Nova** | Wizard desacoplado |
| `/profiles` | **Nova** | Seletor de perfis (ex-launcher) |
| `/planners` | **Nova** | Seletor de planners por perfil |
| `/invite` | **Nova** | Aceitar convites |
| `/settings` | **Nova** | Configuracoes |

### 5. Modelo de Dados - Sem Mudancas

As mudancas sao apenas de **fluxo/navegacao**, nao de dados:
- Avatar model: sem alteracoes
- Planner model: sem alteracoes
- Invitation model: sem alteracoes (ja implementado)

### 6. Sistema de Guards - Simplificado

**ANTES:** Guards obrigatorios em RootLayout.tsx
```typescript
// Redirecionamentos forcados
FIRST_LAUNCH → /welcome
NEEDS_AVATAR → /launcher
NEEDS_PLANNER → /planner-select
```

**DEPOIS:** Navegacao livre com contexto
```typescript
// Apenas verificacoes leves
ENTERING → / (permanece)
MENU → qualquer tela permitida
WIZARD → pode sair para menu a qualquer momento
DASHBOARD → requer apenas: hasSelectedProfile && hasSelectedPlanner
```

**Nova logica:**
- [OK] Se nao tem perfil selecionado: mostra opcao de criar/selecionar
- [OK] Se nao tem planner selecionado: mostra opcao de criar/participar
- [OK] Nunca redireciona forcado, apenas mostra estado atual

### 7. Integracao com Multi-Usuario (ADR-008)

A nova navegacao integra-se perfeitamente com o sistema multi-usuario:

**Cenario: Participar de Planner Compartilhado**
```
ENTRAR → Menu → Participar de Convite
↓
[Insere Token]
↓
[Aceita Convite]
↓
Dashboard (como Membro)
↓
Menu → Trocar Perfil (se quiser criar o proprio)
```

**Vantagem:** Usuario pode participar imediatamente sem criar nada.

## Consequencias

### Positivas
- [OK] Liberdade total de navegacao
- [OK] Suporta caso de uso "so participar"
- [OK] Reduz friccao no onboarding
- [OK] Menu sempre acessivel (nao se sente preso)
- [OK] Facilita testes e exploracao
- [OK] Integra naturalmente com convites

### Trade-offs
- [WARN] Complexidade aumentada (mais rotas)
- [WARN] Estado da aplicacao menos previsivel
- [WARN] Pode confundir usuarios que esperam linearidade
- [WARN] Requer testes mais extensivos

### Neutralizacoes
- **Previsibilidade:** Menu sempre visivel no dashboard
- **Orientacao:** Wizard mostra progresso claro
- **Recuperacao:** "Voltar ao Menu" em todas as telas
- **Guidance:** Tooltips e hints contextuais

## Alternativas Consideradas

### 1. Manter fluxo linear obrigatorio
- **Rejeitada:** Nao atende caso "so participar"
- Usuario frustrado por nao poder pular

### 2. Adicionar "Pular" apenas no Step 2
- **Rejeitada:** Ainda obriga criar perfil primeiro
- Nao resolve participacao sem criacao

### 3. Menu lateral persistente em todas as telas
- **Rejeitada:** Complexo visualmente
- onboarding deve ser focado

### 4. Bottom navigation (mobile-first)
- **Rejeitada:** Nao escala para desktop
- Menu central e mais flexivel

## Implementacao

### Fase 1: Fundacao
1. Criar ADR-009 [OK]
2. Modificar `/` (welcome) para versao simplificada [OK]
3. Criar `/menu` com 4 opcoes [OK]
4. Simplificar sistema de guards [OK]

### Fase 2: Wizards e Selecao
1. Criar `/wizard/create` desacoplado [PENDING] **PENDENTE**
2. Adicionar botao "Pular" no Step 2 [PENDING] **PENDENTE**
3. Criar `/profiles` (refatorar launcher) [PENDING] **PENDENTE**
4. Criar `/planners` (refatorar planner-select) [PENDING] **PENDENTE**

### Fase 3: Convites
1. Criar `/invite` [PENDING] **PENDENTE**
2. Integrar com commands existentes [PENDING] **PENDENTE**
3. Fluxo de aceitar convite [PENDING] **PENDENTE**

### Fase 4: Integracao
1. Acesso rapido no menu [OK]
2. Breadcrumb navigation [PENDING] **PENDENTE**
3. Animacoes e polimento [OK]

## Mapeamento de Rotas - Implementacao vs Proposta

| Rota Proposta (ADR-009) | Rota Atual | Status | Acao Necessaria |
|-------------------------|------------|--------|-----------------|
| `/` | `/welcome` | [WARN] **INCONSISTENTE** | `/` deve ser landing, nao `/welcome` |
| `/menu` | `/menu` | [OK] **OK** | Ja implementado |
| `/wizard/create` | NAO EXISTE | [FAIL] **FALTANDO** | Criar wizard desacoplado |
| `/profiles` | `/launcher` | [WARN] **INCONSISTENTE** | Renomear launcher para profiles |
| `/planners` | `/planner-select` | [WARN] **INCONSISTENTE** | Renomear ou manter como alias |
| `/invite` | NAO EXISTE | [FAIL] **FALTANDO** | Criar tela de convites |
| `/settings` | NAO EXISTE | [FAIL] **FALTANDO** | Criar tela de configuracoes |

## Revisao de Fluxos - Implementacao Atual

### Fluxo 1: Primeira vez (FIRST_LAUNCH)

**Implementado:**
```
1. Usuario abre app
2. → /welcome (boas-vindas)
3. → Clica "ENTRAR"
4. → /menu (hub)
5. → Clica "Criar Novo Planejador"
6. → /wizard/create [PENDING] **NAO EXISTE**
   → Deveria: Criar avatar → Criar planner → Dashboard
   → Atual: Provavelmente vai para /onboarding/avatar
```

**Problema:** O botao "Criar Novo Planejador" no menu aponta para `/wizard/create` que nao existe.

### Fluxo 2: Criar Avatar (via Onboarding)

**Implementado em** `/onboarding/avatar`:
```
Linha 80: goto('/onboarding/planner');
```

**Problema:** Vai direto para criar planner, nao da opcao de voltar ao menu.

**Correcao necessaria:**
```typescript
// Deveria ir para tela de decisao
goto('/onboarding/decision'); // ou mostrar modal
```

### Fluxo 3: Selecao de Perfil

**Implementado em** `/launcher`:
```typescript
Linha 27: goto('/planner-select'); // Seleciona avatar -> vai para planner-select
```

**Problema:** Nao vai para o menu como proposto no ADR-009.

**Correcao necessaria:**
```typescript
// Deveria ir para menu
avatarStore.select(avatar);
goto('/menu');
```

### Fluxo 4: Guards de Navegacao

**Implementado em** `src/lib/stores/app.ts`:

```typescript
Linha 248-261: getHomeRoute(state)
  case 'NEEDS_AVATAR':
    return '/launcher';  // [FAIL] Deveria ser '/profiles'
  case 'NEEDS_PLANNER':
    return '/planner-select';  // [FAIL] Deveria ser '/menu'
```

**Problema:** Ainda usa rotas antigas nos redirecionamentos.

**Correcao necessaria:**
```typescript
getHomeRoute(state: AppState): string {
  switch (state) {
    case 'FIRST_LAUNCH':
      return '/welcome';
    case 'NEEDS_AVATAR':
      return '/profiles';  // [OK] Atualizado
    case 'NEEDS_PLANNER':
      return '/menu';  // [OK] Atualizado - usuario pode escolher criar ou participar
    case 'READY':
      return '/';
    default:
      return '/welcome';
  }
}
```

## Validacao

### Metricas de Sucesso
| Metrica | Antes | Alvo |
|---------|-------|------|
| Tempo ate primeiro uso | 3-5 min | 1-2 min |
| Taxa de abandono no onboarding | ?% | <20% |
| Usuarios que participam sem criar | 0% | >15% |
| Reclamacoes de "ficar preso" | ?% | 0% |

### Testes Necessarios
- [ ] Usuario novo completo
- [ ] Usuario novo (pula planner)
- [ ] Participar de convite
- [ ] Alternar entre perfis
- [ ] Voltar ao menu de qualquer tela

## Revisao Post-Implementacao

### Issues Identificados

1. **Rotas desatualizadas**: `launcher` e `planner-select` em uso, mas ADR-009 propoe `/profiles` e `/planners`
2. **Redirecionamentos antigos**: `getHomeRoute` usa rotas antigas
3. **Wizard nao implementado**: `/wizard/create` nao existe
4. **Tela de convites ausente**: `/invite` nao existe
5. **Configuracoes ausente**: `/settings` nao existe
6. **Fluxo de onboarding rigido**: `/onboarding/avatar` vai direto para planner sem opcao de menu

### Checklist de Correcao

- [ ] Renomear `/launcher` para `/profiles` (ou criar alias)
- [ ] Criar `/wizard/create` com wizard desacoplado
- [ ] Modificar `/onboarding/avatar` para redirecionar para tela de decisao
- [ ] Criar `/onboarding/decision` (tela de escolha pos-perfil)
- [ ] Atualizar `getHomeRoute` para usar rotas novas
- [ ] Criar `/invite` para aceitar convites
- [ ] Criar `/settings` basico
- [ ] Adicionar botao "Pular" em `/wizard/create` (step 2)
- [ ] Testar fluxo: Menu → Criar → Voltar ao Menu → Participar

## Referencias
- [ADR-007](007-onboarding-flow-and-app-state.md) - Onboarding Flow (superseded)
- [ADR-008](008-multi-user-planner-system.md) - Multi-User System
- [GUARDRAILS.md](../GUARDRAILS.md) - G-D01 Architectural Change
- Notion - Progressive Onboarding Pattern
- Figma - Hub Navigation Pattern

---

**Status:** Accepted
**Data:** 2026-03-23
**Ultima Revisao:** 2026-03-24
**Autor:** Miguel Martins

**Notas de Revisao:**
Documento atualizado para refletir estado atual de implementacao vs proposta. Identificadas inconsistencias entre ADR e codigo. Criado checklist de correcao para alinhar implementacao com arquitetura proposta.
