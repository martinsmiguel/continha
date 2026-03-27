-- Migration 008: Add planner_members and invitations tables
-- This migration implements the multi-user planner system from ADR-008

-- Create planner_members table (JOIN table between planners and members)
CREATE TABLE IF NOT EXISTS planner_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Foreign keys
    planner_id INTEGER NOT NULL,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    
    -- Role and permissions
    role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'admin', 'member')),
    can_create_transactions BOOLEAN NOT NULL DEFAULT 1,
    can_edit_transactions BOOLEAN NOT NULL DEFAULT 0,
    can_delete_transactions BOOLEAN NOT NULL DEFAULT 0,
    can_view_financials BOOLEAN NOT NULL DEFAULT 1,
    can_invite_members BOOLEAN NOT NULL DEFAULT 0,
    
    -- Access control
    is_active BOOLEAN NOT NULL DEFAULT 0,
    
    -- Invitation tracking
    invited_by_member_id INTEGER REFERENCES members(id),
    invited_at TEXT NOT NULL,
    accepted_at TEXT,
    accepted_by_member_id INTEGER REFERENCES members(id),
    
    -- Timestamps
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    
    -- Constraints
    UNIQUE(planner_id, member_id)
);

-- Create indexes for planner_members
CREATE INDEX IF NOT EXISTS idx_planner_members_planner ON planner_members(planner_id);
CREATE INDEX IF NOT EXISTS idx_planner_members_member ON planner_members(member_id);
CREATE INDEX IF NOT EXISTS idx_planner_members_role ON planner_members(role);
CREATE INDEX IF NOT EXISTS idx_planner_members_active ON planner_members(is_active);

-- Create invitations table
CREATE TABLE IF NOT EXISTS invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Foreign keys
    planner_id INTEGER NOT NULL,
    sender_member_id INTEGER NOT NULL REFERENCES members(id),
    recipient_member_id INTEGER REFERENCES members(id),
    
    -- Invitation details
    token TEXT NOT NULL UNIQUE,
    email TEXT,
    message TEXT,
    role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'admin', 'member')),
    
    -- Status tracking
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'expired', 'cancelled')),
    attempts_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    sent_at TEXT,
    accepted_at TEXT,
    cancelled_at TEXT,
    
    -- Constraints
    UNIQUE(planner_id, recipient_member_id, role)
);

-- Create indexes for invitations
CREATE INDEX IF NOT EXISTS idx_invitations_planner ON invitations(planner_id);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_sender ON invitations(sender_member_id);
CREATE INDEX IF NOT EXISTS idx_invitations_recipient ON invitations(recipient_member_id);
CREATE INDEX IF NOT EXISTS idx_invitations_status ON invitations(status);

-- Record this migration
INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (8, datetime('now'));
