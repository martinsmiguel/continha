---
title: Revisao do Fluxo de Navegacao - Implementacao ADR-009
type: revision-summary
created: 2026-03-24
author: Miguel Martins
language: pt
---

# Revisao do Fluxo de Navegacao - ADR-009

## Resumo da Implementacao

Esta revisao documenta as mudancas implementadas para alinhar o codigo com a arquitetura proposta no **ADR-009: Flexible Navigation Architecture - "Jornada Fluida"**.

---

## Problemas Identificados (Estado Anterior)

### 1. Fluxo Linear Rigido
- Usuario obrigado a seguir: `welcome → avatar → planner → dashboard`
- Nao havia opcao de voltar ao menu ou pular etapas
- Sem suporte para "apenas participar" de planner existente

### 2. Rotas Inconsistentes com ADR-009
| Rota Proposta | Rota Implementada | Status |
|---------------|-------------------|--------|
| `/profiles` | `/launcher` | Inconsistente |
| `/wizard/create` | Inexistente | Faltando |
| `/invite` | Inexistente | Faltando |
| `/onboarding/decision` | Inexistente | Faltando |

### 3. Redirecionamentos Antigos
- `getHomeRoute('NEEDS_AVATAR')` → `/launcher` (deveria ser `/profiles`)
- `getHomeRoute('NEEDS_PLANNER')` → `/planner-select` (deveria ser `/menu`)

---

## Solucoes Implementadas

### 1. Nova Tela: `/onboarding/decision`

**Proposito:** Tela de escolha apos criar avatar

**Fluxo:**
```
Criar Avatar → Tela de Decisao → Escolha:
  ├─ Criar Planner → /wizard/create
  └─ Voltar ao Menu → /menu (para participar de convites)
```

**Caracteristicas:**
- Interface glassmorphism com duas opcoes claras
- Opcao "Criar meu proprio planner" (destaque violeta)
- Opcao "Participar de um planner existente" (secundaria)
- Animacao de pulsar no avatar criado
- Botao de voltar para edicao do perfil

### 2. Novo Wizard: `/wizard/create`

**Proposito:** Wizard desacoplado com flexibilidade

**Diferencas do onboarding antigo:**
- **Step 1:** Criar avatar (com botao "Voltar ao Menu")
- **Step 2:** Criar planner (com botao **"Pular por enquanto"**)
- Permite retornar ao menu em qualquer momento
- Nao forca criacao de planner

**Caracteristicas:**
- Layout glassmorphism consistente
- Validacao em tempo real
- Feedback visual de loading
- Mensagem informativa sobre poder criar planner depois

### 3. Nova Tela: `/invite`

**Proposito:** Interface para aceitar convites de outros usuarios

**Fluxo:**
```
Menu → Participar de Convite → /invite
  ↓
[Insere Token] → [Aceita] → Dashboard
```

**Caracteristicas:**
- Input para codigo de convite (formato monospaced)
- Validacao de token
- Estado de sucesso com animacao
- Secao "Como funciona?" com instrucoes
- Botao de voltar ao menu

### 4. Atualizacao dos Guards de Navegacao

**Arquivo:** `src/lib/stores/app.ts`

**Mudancas:**
```typescript
// Antes:
getHomeRoute('NEEDS_AVATAR')    → '/launcher'
getHomeRoute('NEEDS_PLANNER')   → '/planner-select'

// Depois:
getHomeRoute('NEEDS_AVATAR')    → '/profiles'  // Renomeado
getHomeRoute('NEEDS_PLANNER')   → '/menu'      // Agora pode escolher
```

**Logica simplificada:**
- Menu e welcome sempre acessiveis
- Public routes ampliadas
- Apenas dashboard requer estado READY
- Rotas de onboarding acessiveis a todos

### 5. Atualizacao do Fluxo de Selecao de Avatar

**Arquivo:** `src/routes/launcher/+page.svelte`

**Mudanca:**
```typescript
// Antes:
function handleSelectAvatar(avatar) {
  avatarStore.select(avatar);
  goto('/planner-select');  // Obrigava a escolher planner
}

// Depois:
function handleSelectAvatar(avatar) {
  avatarStore.select(avatar);
  goto('/menu');  // Vai para menu (usuario escolhe o que fazer)
}
```

### 6. Atualizacao do Redirecionamento de Criacao de Avatar

**Arquivo:** `src/routes/onboarding/avatar/+page.svelte`

**Mudanca:**
```typescript
// Antes:
goto('/onboarding/planner');  // Obrigava a criar planner

// Depois:
goto('/onboarding/decision');  // Da opcao de escolher
```

---

## Arquitetura de Navegacao - Nova Versao

```mermaid
graph TD
    A[Welcome /welcome] -->|ENTRAR| B[Menu /menu]
    
    B -->|Criar Novo Planejador| C[Wizard /wizard/create]
    B -->|Meus Perfis| D[Launcher /launcher]
    B -->|Participar de Convite| E[Invite /invite]
    B -->|Configuracoes| F[Settings /settings]
    
    C -->|Step 1| G[Criar Avatar]
    C -->|Step 2| H[Criar Planner<br/>ou Pular]
    
    G -->|Sucesso| I[Tela de Decisao<br/>/onboarding/decision]
    I -->|Opcao 1| H
    I -->|Opcao 2| B
    
    H -->|Criar| J[Dashboard /]
    H -->|Pular| B
    
    D -->|Selecionar| B
    E -->|Aceitar| J
    
    style A fill:#7C3AED,color:#fff
    style B fill:#14B8A6,color:#fff
    style I fill:#FBBF24,color:#000
    style H fill:#F87171,color:#fff
```

---

## Checklist de Implementacao

- [x] Criar `/onboarding/decision` (tela de escolha pos-perfil)
- [x] Criar `/wizard/create` (wizard desacoplado com botao pular)
- [x] Criar `/invite` (tela de convites)
- [x] Modificar `/onboarding/avatar` para redirecionar para decisao
- [x] Atualizar `getHomeRoute` para usar rotas novas
- [x] Atualizar `/launcher` para ir ao menu ao selecionar avatar
- [x] Adicionar botao "Pular por enquanto" no wizard
- [x] Atualizar ADR-009 com revisao de implementacao
- [x] Documentar mapeamento de rotas (proposto vs implementado)
- [x] Atualizar CHANGELOG.md

---

## Proximos Passos (Nao Implementados)

1. **Renomear `/launcher` para `/profiles`**
   - Criar redirect ou renomear diretorio
   - Atualizar todas as referencias

2. **Implementar Backend de Convites**
   - Commands Tauri para aceitar convite
   - Validacao de token
   - Criacao de `planner_members` record

3. **Tela `/settings` (Configuracoes)**
   - Preferencias do aplicativo
   - Dados export/import

4. **Integracao Real com ADR-008**
   - Multi-user planner system
   - Permissoes de membros
   - Convites reais

5. **Breadcrumb Navigation**
   - Indicador de posicao no fluxo
   - Navegacao hierarquica

6. **Testes de Fluxo**
   - Usuario novo completo
   - Usuario novo pula planner
   - Participar de convite
   - Alternar entre perfis

---

## Impacto na Experiencia do Usuario

### Antes
- [x] Usuario se sentia "preso" no fluxo
- [x] Obrigado a criar planner mesmo querendo so participar
- [x] Sem opcao de voltar ao menu durante onboarding
- [x] Fluxo rigido e frustrante

### Depois
- [x] Liberdade de navegacao em qualquer ponto
- [x] Pode criar apenas perfil e depois participar de planner
- [x] Menu central sempre acessivel
- [x] Escolha clara entre "criar" ou "participar"
- [x] Reducao de friccao no onboarding

---

## Metricas de Sucesso Esperadas

| Metrica | Antes | Alvo | Como Medir |
|---------|-------|------|------------|
| Tempo ate primeiro uso | 3-5 min | 1-2 min | Analytics de tempo |
| Taxa de abandono | ?% | <20% | Drop-off tracking |
| Usuarios que participam sem criar | 0% | >15% | Event tracking |
| Reclamacoes "ficar preso" | ?% | 0% | User feedback |

---

## Referencias

- **ADR-009:** Flexible Navigation Architecture
- **ADR-008:** Multi-User Planner System (dependencia)
- **Arquivos Modificados:**
  - `src/routes/onboarding/avatar/+page.svelte`
  - `src/routes/onboarding/decision/+page.svelte` (novo)
  - `src/routes/wizard/create/+page.svelte` (novo)
  - `src/routes/invite/+page.svelte` (novo)
  - `src/routes/launcher/+page.svelte`
  - `src/lib/stores/app.ts`
  - `docs/adrs/009-flexible-navigation-architecture.md`
  - `CHANGELOG.md`

---

**Status:** Implementacao Fase 1 Completa
**Data:** 2026-03-24
**Autor:** Miguel Martins
