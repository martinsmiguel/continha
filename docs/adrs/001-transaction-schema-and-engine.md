---
id: ADR-001
title: Transaction Schema and Engine Architecture
type: adr
status: accepted
created: 2026-03-18
author: Miguel Martins
language: pt-br
supersedes: []
tags: [database, schema, transactions, architecture]
---

## Contexto

O Continha precisa armazenar e processar transações financeiras de grupos pequenos (2-8 pessoas). Precisamos de:

1. **Persistência confiável** - SQLite como banco local, arquivo .planner portável
2. **Modelagem flexível** - Suportar diferentes tipos de transações (despesa, receita, transferência)
3. **Cálculo de saldo** - Liquidez em tempo real com shadow buffer
4. **Rastreabilidade** - Auditoria de quem criou/modificou cada transação
5. **100% offline** - Sem dependências externas

## Decisão

### 1. Estrutura de Tabelas

#### Tabela: `planners`
Meta-informações sobre o arquivo .planner atual.

```sql
CREATE TABLE planners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL, -- ISO 8601
    updated_at TEXT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'BRL'
);
```

#### Tabela: `members`
Pessoas participantes do grupo financeiro.

```sql
CREATE TABLE members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    created_at TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1
);
```

#### Tabela: `transactions`
Registro de todas as movimentações financeiras.

```sql
CREATE TABLE transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Identificação
    description TEXT NOT NULL,
    
    -- Valores
    amount_cents INTEGER NOT NULL, -- Sempre em centavos (evita float)
    currency TEXT NOT NULL DEFAULT 'BRL',
    
    -- Tipo e Natureza
    type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending', 'confirmed', 'cancelled')),
    
    -- Relacionamentos
    payer_id INTEGER REFERENCES members(id),
    payee_id INTEGER REFERENCES members(id), -- Para transferências
    
    -- Método de pagamento
    payment_method TEXT CHECK(payment_method IN ('cash', 'debit', 'credit', 'transfer', 'other')),
    
    -- Datas
    transaction_date TEXT NOT NULL, -- ISO 8601
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    
    -- Metadados
    created_by TEXT NOT NULL, -- Identificador do usuário/sistema
    notes TEXT
);

-- Índices para performance
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_payer ON transactions(payer_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);
```

### 2. Transaction Engine

#### Responsabilidades
- **Validação**: Garantir integridade dos dados antes de persistir
- **Cálculo de Impacto**: Determinar como a transação afeta saldos
- **Shadow Buffer**: Manter estado temporário de transações pendentes
- **Liquidez**: Calcular saldo disponível em tempo real

#### Componentes

**TransactionValidator**
- Valida campos obrigatórios
- Valida referências (payer_id existe?)
- Valida regras de negócio (transferência precisa payee_id)

**TransactionProcessor**
- Calcula impacto no saldo
- Atualiza shadow buffer se status = pending
- Executa cálculos em memória (sem persistir estado intermediário)

**LiquidityCalculator**
- `available_balance = income_confirmed - expense_confirmed`
- `future_commitments = pending_credits + pending_debits`
- `real_liquidity = available_balance - future_commitments`

### 3. Migrations

Sistema de migrations versionadas:
- `migrations/001_initial_schema.sql`
- Controle de versão na tabela `schema_migrations`

### 4. Convenções

**Valores Monetários**
- Sempre armazenados em centavos (INTEGER)
- Nunca usar float para dinheiro
- Conversão apenas na camada de apresentação

**Datas**
- Sempre ISO 8601 (YYYY-MM-DDTHH:mm:ssZ)
- UTC internamente, localização na UI

**IDs**
- SQLite AUTOINCREMENT
- i64 no Rust (compatível com SQLite)

## Consequências

### Positivas
- Schema simples e direto
- SQLite é portável e não requer servidor
- Shadow buffer permite simulações sem persistir
- Índices garantem performance em consultas comuns

### Trade-offs
- Sem suporte nativo a múltiplas moedas (todos valores em cents)
- Sem histórico de alterações (apenas created_at/updated_at)
- Sem controle de acesso granular (todos membros veem tudo)

## Alternativas Consideradas

### Separar Transações em Tabelas Diferentes (expenses, incomes, transfers)
**Rejeitada**: Overkill para MVP, queries complexas, manutenção difícil.

### Usar JSON para Campos Dinâmicos
**Rejeitada**: Perde integridade referencial, queries complexas, não é SQL-native.

### Postgres/MySQL
**Rejeitada**: Requer servidor, viola offline-first, não portável como arquivo.

## Implementação

### Estrutura de Arquivos
```
src-tauri/src/
├── lib.rs                 # Entry point, AppState, comandos Tauri
├── main.rs                # Binary
├── models/
│   ├── mod.rs             # Re-exports
│   ├── transaction.rs     # Transaction, TransactionType, etc.
│   └── member.rs          # Member, MemberId
├── engine/
│   ├── mod.rs             # Re-exports
│   ├── validator.rs       # TransactionValidator, TransactionValidationError
│   ├── processor.rs       # TransactionProcessor, ProcessingResult
│   └── liquidity.rs       # LiquidityCalculator, LiquidityState, LiquiditySummary
├── repositories/
│   ├── mod.rs             # Re-exports
│   ├── database.rs        # Database, DatabaseError, migrations
│   ├── member_repo.rs     # MemberRepository
│   └── transaction_repo.rs # TransactionRepository
└── commands/
    ├── mod.rs             # Re-exports
    ├── member_cmds.rs     # Commands for members
    └── transaction_cmds.rs # Commands for transactions
```

### Dependências Rust
- `rusqlite` - SQLite bindings (com bundled e chrono)
- `serde` - Serialização
- `chrono` - Datas
- `thiserror` - Error handling
- `tempfile` - Testes (dev dependency)

## Observações de Implementação

### Decisões Tomadas
1. **Currency padrão**: "BRL" para real brasileiro
2. **Storage de valores monetários**: Em centavos (INTEGER) para evitar floating point
3. **Datas**: ISO 8601 em UTC internamente, localização na UI
4. **Schema migrations**: Tabela `schema_migrations` para versionamento
5. **Soft delete**: `is_active` em members, `status` em transactions

### Guardrails Implementados
- G-A01: Ordem Core-First seguida (Models -> Engine -> Repositories -> Commands)
- G-A02: 100% offline, SQLite local
- G-Q01: Sem TODOs/FIXMEs no código
- G-Q03: Error handling completo com `thiserror`
- G-Q04: Valores em constantes (currency "BRL" default)

### Testes
Todos os módulos possuem testes unitários:
- `models/`: Criação, validação, impacto de transações
- `engine/`: Validação, processamento, cálculo de liquidez
- `repositories/`: CRUD, queries, migrations

## Referências
- [ADR-000](000-define-documentation-strategy.md) - Estratégia de documentação
- [GUARDRAILS.md](../GUARDRAILS.md) - Regras não negociáveis
- SQLite Foreign Keys: https://www.sqlite.org/foreignkeys.html

---

**Status:** Accepted  
**Data:** 2026-03-18
