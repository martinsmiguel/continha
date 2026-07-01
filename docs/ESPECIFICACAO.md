---
title: Especificacao do Sistema - Continha
type: specification
created: 2026-05-11
author: Miguel Martins
language: pt
last_updated: 2026-06-30
---

# Especificacao do Sistema

Documento de requisitos e especificacao funcional do Continha.

---

## 1. Visao Geral

O Continha e um aplicativo desktop de controle financeiro colaborativo multi-usuario, 100% offline. Ele permite que grupos pequenos (2-8 pessoas) gerenciem financas compartilhadas atraves de arquivos `.planner` locais, sem depender de servidores externos ou conexao com internet.

### Stack Tecnologica

| Componente | Tecnologia | Versao |
|-----------|-----------|--------|
| Desktop Shell | Tauri | 2.x |
| Frontend | Next.js (App Router) + React | 16.x + 19.x |
| Estilizacao | Tailwind CSS | 4.x |
| State Management | Zustand | 5.x |
| Server State | TanStack Query | 5.x |
| Formularios | React Hook Form | 7.x |
| Validacao | Zod | 4.x |
| Backend | Rust | 2021 |
| Database Driver | rusqlite | 0.32 |
| Database | SQLite (.planner) | 3.x |
| Valores Monetarios | Inteiros (centavos) | — |

---

## 2. Glossario

| Termo | Definicao |
|-------|-----------|
| **Planner** | Um arquivo `.planner` (SQLite) que armazena dados financeiros de um grupo |
| **Profile** | Perfil de usuario (nome + avatar) |
| **Member** | Membro associado a um planner |
| **Transaction** | Lancamento financeiro (receita/despesa) vinculado a um membro |
| **Goal** | Meta financeira / sinking fund |
| **Quadro** | Nome de tela para um planner no frontend |
| **Liquidity** | Saldo disponivel calculado a partir das transacoes confirmadas |
| **Centavos** | Formato de armazenamento de valores: inteiros (R$ 1,00 = 100) |

---

## 3. Requisitos Funcionais

### 3.1 Profiles (Perfis)

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-001 | Criar perfil com nome e avatar | Alta | `profile-select.contract.ts` |
| RF-002 | Listar perfis existentes | Alta | `profile-select.contract.ts` |
| RF-003 | Selecionar perfil ativo | Alta | `launcher-home.contract.ts` |
| RF-004 | Editar nome do perfil | Media | `profile-select.contract.ts` |
| RF-005 | Excluir perfil | Baixa | `profile-select.contract.ts` |

### 3.2 Planners (Quadros)

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-010 | Criar planner com nome, descricao e icone | Alta | `single-player.contract.ts` |
| RF-011 | Listar planners do usuario | Alta | `single-player.contract.ts` |
| RF-012 | Excluir planner | Alta | `single-player.contract.ts` |
| RF-013 | Gerar codigo de convite para planner | Alta | `multi-player.contract.ts` |
| RF-014 | Entrar em planner via codigo de convite | Alta | `multi-player.contract.ts` |
| RF-015 | Listar quadros compartilhados | Alta | `multi-player.contract.ts` |
| RF-016 | Selecionar planner ativo | Alta | `financial-dashboard.contract.ts` |

### 3.3 Membros

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-020 | Adicionar membro ao planner | Alta | `financial-dashboard.contract.ts` |
| RF-021 | Remover membro do planner | Media | `financial-dashboard.contract.ts` |
| RF-022 | Listar membros do planner | Alta | `financial-dashboard.contract.ts` |
| RF-023 | Alterar papel do membro (owner/admin/member) | Media | `financial-dashboard.contract.ts` |

### 3.4 Transacoes

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-030 | Registrar transacao (tipo, valor, descricao, membro) | Alta | `financial-dashboard.contract.ts` |
| RF-031 | Listar transacoes do planner | Alta | `financial-dashboard.contract.ts` |
| RF-032 | Excluir transacao | Alta | `financial-dashboard.contract.ts` |
| RF-033 | Editar transacao | Alta | `financial-dashboard.contract.ts` |
| RF-034 | Categorizar transacao por tipo | Media | `financial-dashboard.contract.ts` |
| RF-035 | Filtrar transacoes por periodo, membro, categoria | Media | `financial-dashboard.contract.ts` |
| RF-036 | Ordenar transacoes por data, valor, membro | Media | `financial-dashboard.contract.ts` |
| RF-037 | Importar transacoes de CSV | Media | `financial-dashboard.contract.ts` |
| RF-038 | Exportar transacoes para JSON/CSV | Media | `financial-dashboard.contract.ts` |

### 3.5 Dashboard

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-040 | Exibir saldo atual (liquidity) | Alta | `financial-dashboard.contract.ts` |
| RF-041 | Exibir grafico de receitas vs despesas | Alta | `financial-dashboard.contract.ts` |
| RF-042 | Exibir ranking de gastos por membro | Media | `financial-dashboard.contract.ts` |
| RF-043 | Exibir resumo por periodo (diario/semanal/mensal) | Media | `financial-dashboard.contract.ts` |

### 3.6 Metas (Goals)

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-050 | Criar meta com nome, valor alvo, prazo | Media | `financial-dashboard.contract.ts` |
| RF-051 | Listar metas do planner | Media | `financial-dashboard.contract.ts` |
| RF-052 | Contribuir para uma meta | Media | `financial-dashboard.contract.ts` |
| RF-053 | Exibir progresso da meta | Media | `financial-dashboard.contract.ts` |

### 3.7 Configuracoes

| ID | Descricao | Prioridade | Contrato |
|----|-----------|------------|----------|
| RF-060 | Alternar tema claro/escuro | Baixa | `settings.contract.ts` |
| RF-061 | Gerenciar notificacoes | Baixa | `settings.contract.ts` |

---

## 4. Requisitos Nao-Funcionais

| ID | Descricao | Categoria |
|----|-----------|-----------|
| RNF-001 | 100% offline, sem dependencia de internet | Disponibilidade |
| RNF-002 | Dados armazenados em arquivo `.planner` local | Persistencia |
| RNF-003 | File locking obrigatorio para acesso ao .planner (G-S02) | Concorrencia |
| RNF-004 | Valores monetarios em centavos (inteiros) — sem Float | Precisao |
| RNF-005 | TypeScript strict mode no frontend (G-Q02) | Qualidade |
| RNF-006 | Validacao de entrada em toda borda (Zod) (Principio #19) | Seguranca |
| RNF-007 | Interface em portugues (BRL) | Localizacao |
| RNF-008 | Tema Liquid Glass (escuro + glassmorphism) (ADR-005) | UX |
| RNF-009 | Contrato de tela como fonte da verdade (Principio #29) | Arquitetura |
| RNF-010 | Commits de uma linha em ingles (Principio #27) | Padrao |
| RNF-011 | Nenhum segredo versionado (G-S01) | Seguranca |

---

## 5. Mapeamento Telas x Contratos

| Tela | Contrato | Rotas Frontend | Commands Consumidos |
|------|----------|---------------|---------------------|
| LauncherHome | `launcher-home.contract.ts` | `/` | `get_changelog`, `list_profiles` |
| ProfileSelect | `profile-select.contract.ts` | `/` (dialog) | `create_member`, `list_members`, `update_member` |
| MainMenu | `main-menu.contract.ts` | `/menu` | — |
| SinglePlayer | `single-player.contract.ts` | `/single` | `list_planners`, `create_planner`, `delete_planner` |
| MultiPlayer | `multi-player.contract.ts` | `/multi` | `list_planners`, `invite_member`, `accept_invitation` |
| FinancialDashboard | `financial-dashboard.contract.ts` | `/[id]` | `get_planner`, `list_transactions`, `create_transaction`, `list_goals`, `get_global_liquidity` |
| Settings | `settings.contract.ts` | `/settings` | `update_member`, `update_planner_metadata` |

---

## 6. Arquitetura de Comunicacao

O frontend se comunica com o backend de duas formas:

### 6.1 Tauri Commands (Primario)

Para todas as operacoes de dominio: o frontend chama `invoke('commandName', { ... })`, que executa funcoes Rust via IPC nativo (message passing). O Rust valida, aplica regras de negocio via `engine/`, e persiste via `repositories/` (rusqlite).

```
Frontend (React) → invoke('create_transaction', { ... }) → Tauri IPC
                                                              → commands/transaction_cmds.rs
                                                              → engine/ (regras)
                                                              → repositories/ (rusqlite)
                                                              → SQLite (.planner)
```

### 6.2 API Routes (Auxiliar)

Rotas Next.js mantidas apenas para operacoes que nao fazem parte do dominio principal de dados:

| Rota | Proposito |
|------|-----------|
| `POST /api/seed` | Popular dados de teste |
| `GET /api/reports` | Relatorios e exportacoes |
| `POST /api/ollama` | Integracao com LLM local |
| `GET /api/changelog` | Changelog do app |

---

## 7. Regras de Negocio

### 7.1 Valores em Centavos

Todos os valores monetarios sao armazenados como inteiros (centavos) no SQLite. O frontend formata para exibicao em reais (R$). (ADR-002)

### 7.2 Calculo de Liquidez

```
Available Balance = Confirmed Income - Immediate Expenses
Future Commitments = Pending Credits + Pending Installments
Real Liquidity = Available Balance - Future Commitments
```

### 7.3 Ciclo de Vida de Transacao

```
pending → confirmed → (opcional: cancelled)
```

- `pending`: transacao registrada, aguardando confirmacao
- `confirmed`: transacao confirmada, impacta liquidez
- `cancelled`: transacao cancelada (soft delete)

### 7.4 Metas (Sinking Funds)

Metas sao "virtuais" — o dinheiro real esta na liquidez. Cada contribuicao a uma meta e registrada como transacao separada. (ADR-006)

---

## 8. Convencoes Tecnicas

| Convencao | Regra | Exemplo |
|-----------|-------|---------|
| Nomes em ingles no codigo | Variaveis, funcoes, commits, branches | `createTransaction()` |
| Nomes em portugues na UI | Texto exibido ao usuario | "Criar Transacao" |
| Commits de uma linha | Sem corpo, sem `Co-Authored-By` | `feat: add transaction form` |
| Arquivos de tela: kebab-case | Nomes de arquivo com hifen | `profile-select.contract.ts` |
| Componentes: PascalCase | Nomes de componentes React | `ProfileSelectScreen` |
| Rotas: kebab-case | URLs amigaveis | `/single-player` |
| Sem emojis em arquivos | Nem codigo, nem docs | Use [OK] em vez de ✅ |

---

## 9. Dependencias do Projeto

### Frontend (npm)

- next, react, react-dom
- tailwindcss, tailwind-merge
- zustand (state)
- @tanstack/react-query (server state)
- zod (validacao)
- react-hook-form (formularios)
- @tauri-apps/api, @tauri-apps/cli (Tauri)
- lucide-react (icones)
- framer-motion (animacoes)
- recharts (graficos)
- papaparse (CSV)
- date-fns (datas)

### Backend (Rust/Cargo)

- tauri, tauri-plugin-opener
- serde, serde_json
- rusqlite (com bundled + chrono)
- chrono
- uuid
- thiserror
- dirs

---

## 10. Roteiro de Implementacao

### Versao 0.1.0 (Atual)

| Feature | Status |
|---------|--------|
| CRUD de perfis | Concluido |
| CRUD de quadros/planners | Concluido |
| Convidar membros | Concluido |
| CRUD de transacoes | Concluido |
| Dashboard com metricas | Concluido |
| Temas (Liquid Glass) | Concluido |
| Tauri Commands como camada primaria | Em andamento |
| Metas (Goals) | Planejado |
| Multi-user roles | Planejado |
| Onboarding flexivel | Planejado |
| TanStack Query integrado com invoke() | Planejado |
| react-hook-form + Zod nos formularios | Planejado |

---

## 11. Referencias

- [ARQUITETURA.md](./ARQUITETURA.md) — Arquitetura detalhada
- [ROTEIRO_DE_USO.md](./ROTEIRO_DE_USO.md) — Fluxo de uso completo
- [GUARDRAILS.md](./GUARDRAILS.md) — Regras nao negociáveis
- [ADR-001](./ADRS/001-transaction-schema-and-engine.md) — Schema de transacoes
- [ADR-002](./ADRS/002-valores-em-centavos.md) — Centavos
- [ADR-005](./ADRS/005-liquid-glass-ui-design-system.md) — Design System
- [ADR-006](./ADRS/006-goals-system-architecture.md) — Metas
- [ADR-011](./ADRS/011-nextjs-tauri-architecture.md) — Decisao arquitetural completa (stack + dados)
- [PRINCIPIOS-DE-TRABALHO.md](../user_refs/PRINCIPIOS-DE-TRABALHO.md) — Principios de processo

---

## Historico de Mudancas

| Data | Mudanca | Autor |
|------|---------|-------|
| 2026-07-01 | Stack corrigida: Tauri Commands como primario, API Routes como auxiliar; react-hook-form + Zod adicionados | Assistant |
| 2026-06-30 | Recriada do zero apos perda do arquivo original; stack corrigida para Next.js 16 + Tauri 2 + Rust | Assistant |
| 2026-05-11 | Criacao inicial | Miguel Martins |