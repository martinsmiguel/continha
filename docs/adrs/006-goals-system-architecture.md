---
id: ADR-006
title: Goals System (Sinking Funds) Architecture
type: adr
status: accepted
created: 2026-03-20
author: Miguel Martins
language: pt-br
supersedes: []
tags: [goals, sinking-funds, savings, architecture]
---

## Contexto

O Continha precisa de um sistema de metas financeiras (Sinking Funds) que permita:

1. **Criar objetivos de poupança** - Ex: "Fundo de emergência", "Viagem de férias", "Novo notebook"
2. **Acompanhar progresso** - Visualizar quanto já foi economizado vs meta
3. **Vincular transações** - Despesas e receitas relacionadas à meta
4. **Múltiplos contribuintes** - Vários membros podem contribuir para a mesma meta
5. **Prazos flexíveis** - Metas com ou sem data limite

## Decisão

### 1. Modelo de Dados

#### Tabela: `goals`

```sql
CREATE TABLE goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  target_amount_cents INTEGER NOT NULL, -- Valor alvo em centavos
  current_amount_cents INTEGER NOT NULL DEFAULT 0, -- Valor atual em centavos
  currency TEXT NOT NULL DEFAULT 'BRL',
  
  -- Prazo
  deadline_date TEXT, -- Opcional (NULL = sem prazo)
  
  -- Categoria/Tipo
  category TEXT CHECK(category IN ('emergency', 'vacation', 'purchase', 'education', 'other')),
  
  -- Prioridade (1-5, onde 1 = mais importante)
  priority INTEGER DEFAULT 3 CHECK(priority BETWEEN 1 AND 5),
  
  -- Status
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'completed', 'cancelled')),
  
  -- Relacionamentos
  owner_id INTEGER REFERENCES members(id), -- Responsável principal
  
  -- Controle
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  
  -- Ordem de exibição
  display_order INTEGER DEFAULT 0
);

-- Índices
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_owner ON goals(owner_id);
CREATE INDEX idx_goals_deadline ON goals(deadline_date);
```

#### Tabela: `goal_contributions`

```sql
CREATE TABLE goal_contributions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  goal_id INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id),
  amount_cents INTEGER NOT NULL, -- Pode ser positivo (contribuição) ou negativo (retirada)
  
  -- Vinculação com transação (opcional)
  transaction_id INTEGER REFERENCES transactions(id),
  
  -- Metadados
  contribution_date TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL
);

-- Índices
CREATE INDEX idx_contributions_goal ON goal_contributions(goal_id);
CREATE INDEX idx_contributions_member ON goal_contributions(member_id);
CREATE INDEX idx_contributions_transaction ON goal_contributions(transaction_id);
```

### 2. Arquitetura

#### Estrutura de Arquivos

```
src-tauri/src/
├── models/
│   └── goal.rs              # Goal, GoalCategory, GoalStatus
├── repositories/
│   └── goal_repo.rs         # GoalRepository, GoalContributionRepository
├── engine/
│   └── goal_calculator.rs   # GoalCalculator, progress projections
└── commands/
    └── goal_cmds.rs         # Tauri commands

src/lib/
├── types/
│   └── goal.ts              # TypeScript types
├── stores/
│   └── goals.ts             # Goals store
└── src/features/goals/
    ├── GoalCard.tsx      # Card de meta
    ├── GoalProgress.tsx  # Barra de progresso
    └── GoalForm.tsx      # Form criar/editar
```

#### Modelo Rust

```rust
// src-tauri/src/models/goal.rs
pub struct Goal {
    pub id: GoalId,
    pub name: String,
    pub description: Option<String>,
    pub target_amount_cents: i64,
    pub current_amount_cents: i64,
    pub currency: String,
    pub deadline_date: Option<NaiveDate>,
    pub category: GoalCategory,
    pub priority: i32,
    pub status: GoalStatus,
    pub owner_id: Option<MemberId>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub created_by: String,
    pub display_order: i32,
}

pub enum GoalCategory {
    Emergency,
    Vacation,
    Purchase,
    Education,
    Other,
}

pub enum GoalStatus {
    Active,
    Paused,
    Completed,
    Cancelled,
}

pub struct GoalContribution {
    pub id: ContributionId,
    pub goal_id: GoalId,
    pub member_id: MemberId,
    pub amount_cents: i64,
    pub transaction_id: Option<TransactionId>,
    pub contribution_date: NaiveDate,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}
```

#### GoalCalculator

Responsabilidades:
- Calcular progresso percentual
- Projetar data de conclusão
- Calcular contribuição mensal necessária
- Verificar se meta está atrasada

```rust
pub struct GoalProgress {
    pub percentage: f64,           // 0.0 a 100.0
    pub remaining_cents: i64,      // Quanto falta
    pub is_overdue: bool,          // Passou do deadline
    pub days_remaining: Option<i64>,
    pub monthly_needed_cents: Option<i64>, // Contribuição mensal necessária
}

pub struct GoalCalculator;

impl GoalCalculator {
    pub fn calculate_progress(goal: &Goal) -> GoalProgress;
    pub fn project_completion_date(goal: &Goal, monthly_contribution: i64) -> Option<NaiveDate>;
    pub fn calculate_monthly_needed(goal: &Goal) -> Option<i64>;
}
```

### 3. Fluxos Principais

#### Criar Meta

1. Usuário preenche formulário (nome, valor alvo, prazo, categoria)
2. Sistema valida dados
3. Cria registro em `goals` com `current_amount_cents = 0`
4. Atualiza stores no frontend
5. Exibe meta no dashboard

#### Contribuir para Meta

1. Usuário seleciona meta e valor
2. Pode vincular a uma transação existente ou criar contribuição avulsa
3. Cria registro em `goal_contributions`
4. Atualiza `goals.current_amount_cents`
5. Verifica se meta foi atingida (`current >= target`)

#### Vincular Transação a Meta

1. Ao criar/editar transação, opção "Vincular a meta"
2. Se selecionado, cria `goal_contribution` associada
3. Transação aparece no histórico da meta

### 4. UI/UX

#### Dashboard - Seção Metas

```
┌─────────────────────────────────────────┐
│ Goals                                   │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ [Emergency Fund]          [75%]    │ │
│ │ ████████████████████░░░░  R$ 7.500 │ │
│ │ Target: R$ 10.000 | Due: 2 months │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ [Vacation]              [40%]      │ │
│ │ ████████░░░░░░░░░░░░░░░░  R$ 4.000 │ │
│ │ Target: R$ 10.000 | Due: 6 months │ │
│ └─────────────────────────────────────┘ │
│ [+ New Goal]                           │
└─────────────────────────────────────────┘
```

#### Página de Detalhes da Meta

- Progresso visual (circular ou linear)
- Histórico de contribuições
- Membros contribuintes
- Estatísticas (total contribuído, média mensal, etc.)
- Ações: Editar, Pausar, Completar, Excluir

### 5. Regras de Negócio

1. **Contribuição pode exceder meta** - Permitir "sobre-contribuição"
2. **Meta pode ter saldo negativo** - Se houver retirada autorizada
3. **Meta completada não aceita contribuições** - Status muda para completed
4. **Meta pausada** - Não aparece no cálculo de liquidez
5. **Exclusão de meta** - Soft delete (status = cancelled) ou hard delete?
   - Decisão: Soft delete para preservar histórico

## Consequências

### Positivas
- Sistema completo de poupança com objetivos
- Gamificação natural (progresso visual)
- Preparação para despesas futuras
- Transparência entre membros do grupo

### Trade-offs
- Mais complexidade na criação de transações (vinculação opcional)
- Necessidade de sincronização cuidadosa entre transações e contribuições
- Potencial confusão: "Dinheiro está na conta ou na meta?"
  - Solução: Metas são "virtuais", dinheiro real está na liquidez

## Alternativas Consideradas

### 1. Metas como "sub-contas" físicas
- **Rejeitada**: Complicaria demais o modelo de liquidez

### 2. Sem vinculação a transações
- **Rejeitada**: Perderia rastreabilidade importante

### 3. Apenas uma meta por vez
- **Rejeitada**: Limitaria flexibilidade do usuário

## Implementação

### Migration SQL

```sql
-- Migration 002_add_goals.sql
-- Ver ADR para schema completo
```

### Dependências

- Requer ADR-001 (Transaction Schema) implementado
- Opcional: vinculação com transações

## Referências

- [ADR-001](001-transaction-schema-and-engine.md) - Transaction Schema
- [GUARDRAILS.md](../GUARDRAILS.md) - G-Q04 (no hardcoded values)
- "The Total Money Makeover" - Dave Ramsey (conceito de Sinking Funds)

---

**Status:** Accepted
**Data:** 2026-03-20
