---
id: ADR-008
title: Multi-User Planner System with Invitation Flow
type: adr
status: proposed
created: 2026-03-23
author: Miguel Martins
language: pt-br
supersedes: []
tags: [multi-user, permissions, invitations, collaboration, architecture]
---

## Contexto

O Continha precisa de um fluxo colaborativo onde múltiplos perfis podem participar do mesmo planner para gerenciar finanças de um grupo (ex: casal, família, grupo de amigos).

**Problemas atuais:**
1. Planner é criado por um usuário, mas outros perfis não podem acessar automaticamente
2. Não há sistema de convites para adicionar membros
3. Não há controle de permissões (quem pode criar/editar transações)
4. Fluxo de trabalho para criar um planner compartilhado é ausente

**Escenario de uso:**
- Casal cria um planner (pagamento de aluguel, compras da casa)
- Casal pode adicionar o outro perfil para colaborar
- O outro perfil recebe convite, aceita e passa a ter acesso
- Todos podem lançar despesas/receitas da casa

**Referências:**
- Google Drive / iCloud Drive - Share with others flow
- Trello - Add members and manage permissions
- Leitor de contas conjuntas - Invite to bank account

## Decisão

### 1. Modelo de Dados

#### Tabela: `planner_members` (JOIN table entre planners e members)

```sql
CREATE TABLE planner_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  -- Foreign keys
  planner_id INTEGER NOT NULL REFERENCES planners(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,

  -- Permissions (who can do what)
  can_create_transactions BOOLEAN NOT NULL DEFAULT 1,
  can_edit_transactions BOOLEAN NOT NULL DEFAULT 0,
  can_delete_transactions BOOLEAN NOT NULL DEFAULT 0,
  can_view_financials BOOLEAN NOT NULL DEFAULT 1,
  can_invite_members BOOLEAN NOT NULL DEFAULT 0,

  -- Access control
  is_active BOOLEAN NOT NULL DEFAULT 1,

  -- Invitations
  invitation_token TEXT, -- Token único para convite
  invitation_expires_at TEXT, -- Quando o convite expira
  invited_by_member_id INTEGER REFERENCES members(id),
  invited_at TEXT NOT NULL,
  accepted_at TEXT, -- Quando o membro aceitou
  accepted_by_member_id INTEGER REFERENCES members(id),

  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  -- Constraints: um membro pode ter apenas uma relação por planner
  UNIQUE(planner_id, member_id)
);

-- Índices
CREATE INDEX idx_planner_members_planner ON planner_members(planner_id);
CREATE INDEX idx_planner_members_member ON planner_members(member_id);
CREATE INDEX idx_planner_members_invitation_token ON planner_members(invitation_token);
```

#### Tabela: `invitations` (Tracking de convites)

```sql
CREATE TABLE invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  -- Foreign keys
  planner_id INTEGER NOT NULL REFERENCES planners(id) ON DELETE CASCADE,
  sender_member_id INTEGER NOT NULL REFERENCES members(id),
  recipient_member_id INTEGER, -- O membro que está sendo convidado

  -- Invitation details
  token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL, -- Email do recipiente (opcional se não usar email)
  message TEXT, -- Mensagem opcional para o recipiente
  role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('member', 'admin', 'owner')),

  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'expired', 'cancelled')),
  attempts_count INTEGER DEFAULT 0,

  -- Dates
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  sent_at TEXT, -- Quando foi enviado
  accepted_at TEXT, -- Quando aceitou
  cancelled_at TEXT, -- Quando cancelou

  UNIQUE(planner_id, recipient_member_id, role)
);
```

### 2. Fluxos Principais

#### 2.1 Fluxo de Criação de Planner (Single User)

```
1. Usuário cria planner (já existe no onboarding)
2. Planner criado com owner como único membro
3. Permissões: owner = admin + owner
   - can_create_transactions = true
   - can_edit_transactions = false
   - can_delete_transactions = false
   - can_invite_members = true
```

#### 2.2 Fluxo de Adicionar Membro (Via Token)

```
Cenário 1: Criar novo membro no planner

1. Owner acessa "Membros" no planner
2. Owner clica "Convidar Membro"
3. Owner seleciona membro existente ou cria novo (se não existe)
4. Owner define papel (member, admin)
5. Owner clica "Enviar Convite"
6. Sistema gera token único e salva invitation
7. Owner copia/copia token ou link com token
8. O outro usuário abre o app com o token
9. Sistema valida token, encontra planner
10. Cria planner_members record com is_active = false
11. System notifica: "Convite pendente"

Cenário 2: Usuário com token abre o app

1. Usuário com token abre Continha
2. Sistema valida token
3. Exibe modal: "Você foi convidado para XXX"
4. Usuário clica "Aceitar"
5. Invitation.status = 'accepted'
6. PlannerMembers record ativado (is_active = true)
7. Invitation.removed
8. Usuário pode acessar planner normalmente
```

#### 2.3 Fluxo de Permissões

```
Owner (criador):
- Todo acesso (leitura/escrita)
- Pode adicionar/remover membros
- Pode gerenciar configurações do planner
- Pode convidar novos membros

Admin (convidado):
- Todo acesso (leitura/escrita)
- Pode criar/editar excluir transações
- Pode convidar novos membros (member/admin)
- Não pode remover owner ou outros admins
- Não pode remover o próprio convite

Member (convidado):
- Acesso de leitura (can_view_financials = true)
- Acesso de escrita (can_create_transactions = true)
- Não pode editar/excluir transações de outros membros
- Não pode convidar novos membros
- Não pode alterar permissões de outros membros
```

### 3. Arquitetura

#### Estrutura de Arquivos

```
src-tauri/src/
├── models/
│   ├── mod.rs              # Re-exports
│   ├── planner_member.rs   # PlannerMember, PlannerRole, InvitationStatus
│   └── invitation.rs       # Invitation
├── repositories/
│   ├── mod.rs              # Re-exports
│   ├── planner_member_repo.rs # PlannerMemberRepository, InvitationRepository
├── commands/
│   ├── mod.rs              # Re-exports
│   ├── planner_cmds.rs     # [Atualizado] Adicionar commands de membros do planner
│   └── auth_cmds.rs        # [NOVO] Commands de autenticação e convites
└── lib.rs                  # [Atualizado] Registrar novos commands

src/lib/
├── types/
│   └── index.ts            # [Atualizado] Tipos TypeScript
├── stores/
│   ├── planner_members.ts  # [NOVO] Store de membros do planner
│   └── invitations.ts     # [NOVO] Store de convites
└── services/
    └── tauri.ts            # [Atualizado] Adicionar novos comandos
```

#### Models Rust

```rust
// src-tauri/src/models/planner_member.rs
pub type PlannerId = i64;
pub type MemberId = i64;
pub type InvitationId = i64;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum PlannerRole {
    Owner,
    Admin,
    Member,
}

impl PlannerRole {
    pub fn can_invite(&self) -> bool {
        matches!(self, PlannerRole::Owner | PlannerRole::Admin)
    }

    pub fn can_delete_transactions(&self) -> bool {
        matches!(self, PlannerRole::Owner)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum InvitationStatus {
    Pending,
    Accepted,
    Expired,
    Cancelled,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlannerMember {
    pub id: i64,
    pub planner_id: PlannerId,
    pub member_id: MemberId,
    pub role: PlannerRole,
    pub can_create_transactions: bool,
    pub can_edit_transactions: bool,
    pub can_delete_transactions: bool,
    pub can_view_financials: bool,
    pub can_invite_members: bool,
    pub is_active: bool,
    pub invitation_token: Option<String>,
    pub invitation_expires_at: Option<DateTime<Utc>>,
    pub invited_by_member_id: Option<MemberId>,
    pub invited_at: DateTime<Utc>,
    pub accepted_at: Option<DateTime<Utc>>,
    pub accepted_by_member_id: Option<MemberId>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Invitation {
    pub id: InvitationId,
    pub planner_id: PlannerId,
    pub sender_member_id: MemberId,
    pub recipient_member_id: Option<MemberId>,
    pub token: String,
    pub email: Option<String>,
    pub message: Option<String>,
    pub role: PlannerRole,
    pub status: InvitationStatus,
    pub attempts_count: i32,
    pub created_at: DateTime<Utc>,
    pub expires_at: DateTime<Utc>,
    pub sent_at: Option<DateTime<Utc>>,
    pub accepted_at: Option<DateTime<Utc>>,
    pub cancelled_at: Option<DateTime<Utc>>,
}

// src-tauri/src/models/invitation.rs
pub type InvitationId = i64;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Invitation {
    pub id: InvitationId,
    pub planner_id: PlannerId,
    pub sender_member_id: MemberId,
    pub recipient_member_id: Option<MemberId>,
    pub token: String,
    pub email: Option<String>,
    pub message: Option<String>,
    pub role: PlannerRole,
    pub status: InvitationStatus,
    pub attempts_count: i32,
    pub created_at: DateTime<Utc>,
    pub expires_at: DateTime<Utc>,
    pub sent_at: Option<DateTime<Utc>>,
    pub accepted_at: Option<DateTime<Utc>>,
    pub cancelled_at: Option<DateTime<Utc>>,
}
```

#### Repositories

```rust
// src-tauri/src/repositories/planner_member_repo.rs
pub struct PlannerMemberRepository<'a> {
    db: &'a mut Database,
}

impl<'a> PlannerMemberRepository<'a> {
    pub fn new(db: &'a mut Database) -> Self { /* ... */ }

    // CRUD básico
    pub fn create(&mut self, planner_member: &PlannerMember) -> Result<PlannerId, DatabaseError>
    pub fn find_by_id(&self, id: PlannerId) -> Result<Option<PlannerMember>, DatabaseError>
    pub fn find_by_planner(&self, planner_id: PlannerId) -> Result<Vec<PlannerMember>, DatabaseError>
    pub fn find_by_member(&self, member_id: MemberId) -> Result<Vec<PlannerMember>, DatabaseError>
    pub fn find_active_for_planner(&self, planner_id: PlannerId) -> Result<Vec<PlannerMember>, DatabaseError>

    // Verificações
    pub fn has_access(&self, planner_id: PlannerId, member_id: MemberId) -> Result<bool, DatabaseError>
    pub fn is_owner(&self, planner_id: PlannerId, member_id: MemberId) -> Result<bool, DatabaseError>
    pub fn has_permission(&self, planner_id: PlannerId, member_id: MemberId, permission: &str) -> Result<bool, DatabaseError>

    // Gerenciamento de invitações
    pub fn create_invitation(&mut self, invitation: &Invitation) -> Result<InvitationId, DatabaseError>
    pub fn find_invitation_by_token(&self, token: &str) -> Result<Option<Invitation>, DatabaseError>
    pub fn accept_invitation(&mut self, token: &str, member_id: MemberId) -> Result<PlannerMember, DatabaseError>
    pub fn revoke_invitation(&mut self, token: &str) -> Result<(), DatabaseError>
    pub fn find_pending_invitations_for_member(&self, member_id: MemberId) -> Result<Vec<Invitation>, DatabaseError>
}

// src-tauri/src/repositories/invitation_repo.rs
pub struct InvitationRepository<'a> {
    db: &'a mut Database,
}

impl<'a> InvitationRepository<'a> {
    pub fn new(db: &'a mut Database) -> Self { /* ... */ }

    pub fn create(&mut self, invitation: &Invitation) -> Result<InvitationId, DatabaseError>
    pub fn find_by_id(&self, id: InvitationId) -> Result<Option<Invitation>, DatabaseError>
    pub fn find_by_token(&self, token: &str) -> Result<Option<Invitation>, DatabaseError>
    pub fn find_pending_invitations_for_planner(&self, planner_id: PlannerId) -> Result<Vec<Invitation>, DatabaseError>
    pub fn update_status(&mut self, id: InvitationId, status: InvitationStatus) -> Result<(), DatabaseError>
    pub fn delete(&mut self, id: InvitationId) -> Result<(), DatabaseError>
}
```

#### Tauri Commands

```rust
// src-tauri/src/commands/planner_cmds.rs [ATUALIZADO]

// Commands de gerenciamento de membros do planner
#[tauri::command]
pub fn get_planner_members(
    state: State<'_, AppState>,
    planner_id: PlannerId,
) -> Result<Vec<PlannerMemberResponse>, CommandError>

#[tauri::command]
pub fn invite_member(
    state: State<'_, AppState>,
    request: InviteMemberRequest,
) -> Result<InvitationResponse, CommandError>

#[tauri::command]
pub fn accept_invitation(
    state: State<'_, AppState>,
    token: String,
) -> Result<PlannerMemberResponse, CommandError>

#[tauri::command]
pub fn revoke_invitation(
    state: State<'_, AppState>,
    planner_id: PlannerId,
    member_id: MemberId,
) -> Result<(), CommandError>

#[tauri::command]
pub fn has_permission(
    state: State<'_, AppState>,
    planner_id: PlannerId,
    member_id: MemberId,
    permission: String,
) -> Result<bool, CommandError>
```

### 4. UI/UX

#### Tela de Membros do Planner

```
┌─────────────────────────────────────────┐
│ Members                                │
├─────────────────────────────────────────┤
│                                         │
│ [Owner] João                           │
│  [Admin] Maria                         │
│  [Member] Carlos                       │
│                                         │
│                                         │
│ [+ Invite Member]                       │
└─────────────────────────────────────────┘
```

#### Modal de Convidar Membro

```
┌─────────────────────────────────────────┐
│ Invite Member to Planner              │
├─────────────────────────────────────────┤
│                                         │
│ Search member:                          │
│ [João Silva        ]                    │
│                                         │
│ Role:                                    │
│ ( ) Member  Can create transactions     │
│ ( ) Admin  Can create/edit/delete TX   │
│                                         │
│ Message:                                 │
│ [We need help with rent payments...]   │
│                                         │
│ [Cancel]  [Send Invite]                 │
└─────────────────────────────────────────┘
```

#### Modal de Aceitar Convite

```
┌─────────────────────────────────────────┐
│ Welcome to Planner!                    │
├─────────────────────────────────────────┤
│                                         │
│ You've been invited to                  │
│ "Our House Budget" by João Silva.       │
│                                         │
│ You'll have full access to              │
│ transactions and financial information. │
│                                         │
│ [Accept Invitation]                     │
└─────────────────────────────────────────┘
```

### 5. Regras de Negócio

1. **Token Unique**: Cada invitation tem token único e aleatório (UUID)
2. **Validade**: Convites expiram em 7 dias por padrão
3. **Membro Único**: Um membro pode ter apenas uma relação por planner
4. **Owner Protegido**: Owner não pode ser removido, nem mudar role de outro owner
5. **Admin Protegido**: Admins não podem remover o owner ou outros admins
6. **Soft Delete**: Usuário removido do planner (is_active = false) mantém histórico

### 6. Ações do Fluxo de Conversa

1. **Criar Planner**: Owner é criado automaticamente como admin + owner
2. **Convidar Membro**: Owner envia invitation token
3. **Aceitar Convite**: Usuário com token aceita, ativa planner_members record
4. **Gerenciar Membros**: Owner/Admin pode remover membros
5. **Gerenciar Permissões**: Owner pode alterar roles (member -> admin)
6. **Transferir Owner**: Owner pode se transferir para outro admin

## Consequências

### Positivas
- Fluxo colaborativo completo para grupos pequenos (casal, família, quarto de amigos)
- Controle granular de permissões
- Sistema de convites robusto e seguro
- Permite separação clara de responsabilidades

### Trade-offs
- Aumenta complexidade do código e do banco de dados
- Exige fluxo de onboarding adicional (aceitar convite)
- Múltiplos users compartilhando arquivo .planner
- Integração com user flow existente precisa ser cuidadosa

## Alternativas Consideradas

### 1. CSV Export/Import
- **Rejeitada**: Manual, sem controle de permissões
- Não permite colaboração em tempo real

### 2. Cloud Sync (Google Drive, iCloud)
- **Rejeitada**: Viola G-A02 (offline-only)
- Requer autenticação externa
- Diferenciação entre owners/admins fica complicada

### 3. Todos têm acesso total automaticamente
- **Rejeitada**: Segurança ruim, permissões granulares não possíveis

### 4. Área privada vs planner compartilhado
- **Rejeitada**: Duplicate code, complexidade desnecessária

## Implementação

### Migrações SQL

```sql
-- Migration 008_add_planner_members.sql
CREATE TABLE planner_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  planner_id INTEGER NOT NULL REFERENCES planners(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  can_create_transactions BOOLEAN NOT NULL DEFAULT 1,
  can_edit_transactions BOOLEAN NOT NULL DEFAULT 0,
  can_delete_transactions BOOLEAN NOT NULL DEFAULT 0,
  can_view_financials BOOLEAN NOT NULL DEFAULT 1,
  can_invite_members BOOLEAN NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  invitation_token TEXT,
  invitation_expires_at TEXT,
  invited_by_member_id INTEGER REFERENCES members(id),
  invited_at TEXT NOT NULL,
  accepted_at TEXT,
  accepted_by_member_id INTEGER REFERENCES members(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(planner_id, member_id)
);

CREATE INDEX idx_planner_members_planner ON planner_members(planner_id);
CREATE INDEX idx_planner_members_member ON planner_members(member_id);
CREATE INDEX idx_planner_members_invitation_token ON planner_members(invitation_token);

CREATE TABLE invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  planner_id INTEGER NOT NULL REFERENCES planners(id) ON DELETE CASCADE,
  sender_member_id INTEGER NOT NULL REFERENCES members(id),
  recipient_member_id INTEGER,
  token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  message TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('member', 'admin', 'owner')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'expired', 'cancelled')),
  attempts_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  sent_at TEXT,
  accepted_at TEXT,
  cancelled_at TEXT,
  UNIQUE(planner_id, recipient_member_id, role)
);
```

### Guardrails Implementados
- G-A01: Core-First order seguido (Models -> Repositories -> Commands)
- G-A02: 100% offline, SQLite local
- G-Q01: Sem TODOs/FIXMEs no código
- G-Q03: Error handling completo com `thiserror`
- G-Q04: Valores em constantes (token generation, expiration)

## Referências
- [ADR-001](001-transaction-schema-and-engine.md) - Transaction Schema
- [ADR-007](007-onboarding-flow-and-app-state.md) - App State
- [GUARDRAILS.md](../GUARDRAILS.md) - G-A01 Core-First, G-A02 Offline
- Shared Google Drive - Invite flow
- Trello - Member management

---

**Status:** Proposed
**Data:** 2026-03-23
