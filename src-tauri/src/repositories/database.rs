use rusqlite::Connection;
use std::path::Path;
use thiserror::Error;

/// Errors that can occur in database operations
#[derive(Debug, Error)]
pub enum DatabaseError {
    #[error("SQLite error: {0}")]
    Sqlite(#[from] rusqlite::Error),

    #[error("Connection not established")]
    NotConnected,

    #[error("Migration failed: {0}")]
    MigrationFailed(String),

    #[error("Invalid path: {0}")]
    InvalidPath(String),

    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
}

/// Manages database connections and schema
pub struct Database {
    connection: Option<Connection>,
}

impl Database {
    /// Creates a new database manager (not connected)
    pub fn new() -> Self {
        Self { connection: None }
    }

    /// Opens a connection to a database file
    /// If file doesn't exist, it will be created
    pub fn connect<P: AsRef<Path>>(&mut self, path: P) -> Result<(), DatabaseError> {
        let conn = Connection::open(path)?;
        self.connection = Some(conn);
        Ok(())
    }

    /// Opens an in-memory database (for testing)
    #[cfg(test)]
    pub fn connect_in_memory(&mut self) -> Result<(), DatabaseError> {
        let conn = Connection::open_in_memory()?;
        self.connection = Some(conn);
        Ok(())
    }

    /// Returns a reference to the connection
    pub fn connection(&self) -> Result<&Connection, DatabaseError> {
        self.connection.as_ref().ok_or(DatabaseError::NotConnected)
    }

    /// Returns a mutable reference to the connection
    pub fn connection_mut(&mut self) -> Result<&mut Connection, DatabaseError> {
        self.connection.as_mut().ok_or(DatabaseError::NotConnected)
    }

    /// Closes the current connection gracefully
    pub fn close(&mut self) -> Result<(), DatabaseError> {
        if let Some(conn) = self.connection.take() {
            // Connection is automatically closed when dropped
            // But we can ensure any pending operations complete
            drop(conn);
        }
        Ok(())
    }

    /// Closes the current connection (alias for close)
    pub fn disconnect(&mut self) {
        self.connection = None;
    }

    /// Checks if connected to a database
    pub fn is_connected(&self) -> bool {
        self.connection.is_some()
    }

    /// Runs initial migrations to set up schema
    pub fn run_migrations(&mut self) -> Result<(), DatabaseError> {
        let conn = self.connection_mut()?;

        // Enable foreign keys
        conn.execute("PRAGMA foreign_keys = ON", [])?;

        // Create members table
        conn.execute(
            "CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT,
                created_at TEXT NOT NULL,
                is_active BOOLEAN NOT NULL DEFAULT 1
            )",
            [],
        )?;

        // Create transactions table
        conn.execute(
            "CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                description TEXT NOT NULL,
                amount_cents INTEGER NOT NULL,
                currency TEXT NOT NULL DEFAULT 'BRL',
                type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
                status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending', 'confirmed', 'cancelled')),
                payer_id INTEGER,
                payee_id INTEGER,
                payment_method TEXT CHECK(payment_method IN ('cash', 'debit', 'credit', 'transfer', 'other')),
                transaction_date TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                created_by TEXT NOT NULL,
                notes TEXT
            )",
            [],
        )?;

        // Create indexes
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_payer ON transactions(payer_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type)",
            [],
        )?;

        // Create goals table (002 migration)
        conn.execute(
        "CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        target_amount_cents INTEGER NOT NULL,
        current_amount_cents INTEGER NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'BRL',
        deadline_date TEXT,
        category TEXT CHECK(category IN ('emergency', 'vacation', 'purchase', 'education', 'other')),
        priority INTEGER DEFAULT 3 CHECK(priority BETWEEN 1 AND 5),
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'completed', 'cancelled')),
        owner_id INTEGER REFERENCES members(id),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        created_by TEXT NOT NULL,
        display_order INTEGER DEFAULT 0
    )",
        [],
    )?;

        // Create goal_contributions table
        conn.execute(
            "CREATE TABLE IF NOT EXISTS goal_contributions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goal_id INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
        member_id INTEGER NOT NULL REFERENCES members(id),
        amount_cents INTEGER NOT NULL,
        transaction_id INTEGER REFERENCES transactions(id),
        contribution_date TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
    )",
            [],
        )?;

        // Create goal indexes
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_goals_owner ON goals(owner_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_goals_deadline ON goals(deadline_date)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_contributions_goal ON goal_contributions(goal_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_contributions_member ON goal_contributions(member_id)",
            [],
        )?;
        conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_contributions_transaction ON goal_contributions(transaction_id)",
        [],
    )?;

        // Create planner_members table (Migration 008)
        conn.execute(
            "CREATE TABLE IF NOT EXISTS planner_members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                planner_id INTEGER NOT NULL,
                member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
                role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'admin', 'member')),
                can_create_transactions BOOLEAN NOT NULL DEFAULT 1,
                can_edit_transactions BOOLEAN NOT NULL DEFAULT 0,
                can_delete_transactions BOOLEAN NOT NULL DEFAULT 0,
                can_view_financials BOOLEAN NOT NULL DEFAULT 1,
                can_invite_members BOOLEAN NOT NULL DEFAULT 0,
                is_active BOOLEAN NOT NULL DEFAULT 0,
                invited_by_member_id INTEGER REFERENCES members(id),
                invited_at TEXT NOT NULL,
                accepted_at TEXT,
                accepted_by_member_id INTEGER REFERENCES members(id),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(planner_id, member_id)
            )",
            [],
        )?;

        // Create indexes for planner_members
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_planner_members_planner ON planner_members(planner_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_planner_members_member ON planner_members(member_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_planner_members_role ON planner_members(role)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_planner_members_active ON planner_members(is_active)",
            [],
        )?;

        // Create invitations table (Migration 008)
        // Note: sender_member_id and recipient_member_id are catalog IDs,
        // not local member IDs — no FK constraints because members may not
        // exist locally until they accept (notification-based invite flow)
        conn.execute(
            "CREATE TABLE IF NOT EXISTS invitations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                planner_id INTEGER NOT NULL,
                sender_member_id INTEGER NOT NULL,
                recipient_member_id INTEGER,
                token TEXT NOT NULL UNIQUE,
                email TEXT,
                message TEXT,
                role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'admin', 'member')),
                status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'expired', 'cancelled')),
                attempts_count INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                sent_at TEXT,
                accepted_at TEXT,
                cancelled_at TEXT
            )",
            [],
        )?;

        // Create indexes for invitations
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_invitations_planner ON invitations(planner_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_invitations_sender ON invitations(sender_member_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_invitations_recipient ON invitations(recipient_member_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_invitations_status ON invitations(status)",
            [],
        )?;

        // Create schema_migrations table to track migrations
        conn.execute(
            "CREATE TABLE IF NOT EXISTS schema_migrations (
                version INTEGER PRIMARY KEY,
                applied_at TEXT NOT NULL
            )",
            [],
        )?;

        // Record migrations
        let now = chrono::Utc::now().to_rfc3339();
        let _ = conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (1, ?1)",
            [&now],
        );
        let _ = conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (8, ?1)",
            [&now],
        );

        // Migration 009: Remove FK constraints from transactions table
        // so payer_id/payee_id can store catalog member IDs without FK failure
        let migration_9_applied: bool = conn
            .query_row(
                "SELECT 1 FROM schema_migrations WHERE version = 9",
                [],
                |_| Ok(true),
            )
            .unwrap_or(false);

        if !migration_9_applied {
            conn.execute("PRAGMA foreign_keys = OFF", [])?;

            conn.execute_batch(
                "
                CREATE TABLE transactions_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    description TEXT NOT NULL,
                    amount_cents INTEGER NOT NULL,
                    currency TEXT NOT NULL DEFAULT 'BRL',
                    type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
                    status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending', 'confirmed', 'cancelled')),
                    payer_id INTEGER,
                    payee_id INTEGER,
                    payment_method TEXT CHECK(payment_method IN ('cash', 'debit', 'credit', 'transfer', 'other')),
                    transaction_date TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    created_by TEXT NOT NULL,
                    notes TEXT
                );
                INSERT INTO transactions_new SELECT * FROM transactions;
                DROP TABLE transactions;
                ALTER TABLE transactions_new RENAME TO transactions;
                "
            )?;

            // Recreate indexes
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date)",
                [],
            )?;
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_transactions_payer ON transactions(payer_id)",
                [],
            )?;
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status)",
                [],
            )?;
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type)",
                [],
            )?;

            conn.execute("PRAGMA foreign_keys = ON", [])?;

            let _ = conn.execute(
                "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (9, ?1)",
                [&now],
            );
        }

        // Migration 010: Create notifications table (catalog-level notifications)
        conn.execute(
            "CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                recipient_member_id INTEGER NOT NULL,
                notification_type TEXT NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                planner_db_path TEXT NOT NULL,
                planner_name TEXT NOT NULL,
                invitation_token TEXT NOT NULL,
                sender_name TEXT NOT NULL,
                is_read BOOLEAN NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )",
            [],
        )?;

        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_member_id)",
            [],
        )?;
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_notifications_token ON notifications(invitation_token)",
            [],
        )?;

        let _ = conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (10, ?1)",
            [&now],
        );

        // Migration 011: Remove FK constraints from invitations table
        // (sender/recipient are catalog IDs, may not exist as local members)
        let version_11: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM schema_migrations WHERE version = 11",
                [],
                |row| row.get(0),
            )
            .unwrap_or(0);

        if version_11 == 0 {
            // Recreate invitations table without FK constraints
            conn.execute("CREATE TABLE invitations_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                planner_id INTEGER NOT NULL,
                sender_member_id INTEGER NOT NULL,
                recipient_member_id INTEGER,
                token TEXT NOT NULL UNIQUE,
                email TEXT,
                message TEXT,
                role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'admin', 'member')),
                status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'expired', 'cancelled')),
                attempts_count INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                sent_at TEXT,
                accepted_at TEXT,
                cancelled_at TEXT
            )", [])?;

            conn.execute("INSERT INTO invitations_new SELECT * FROM invitations", [])?;
            conn.execute("DROP TABLE invitations", [])?;
            conn.execute("ALTER TABLE invitations_new RENAME TO invitations", [])?;

            // Recreate indexes
            conn.execute("CREATE INDEX IF NOT EXISTS idx_invitations_planner ON invitations(planner_id)", [])?;
            conn.execute("CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token)", [])?;
            conn.execute("CREATE INDEX IF NOT EXISTS idx_invitations_status ON invitations(status)", [])?;
            conn.execute("CREATE INDEX IF NOT EXISTS idx_invitations_recipient ON invitations(recipient_member_id)", [])?;

            let _ = conn.execute(
                "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (11, ?1)",
                [&now],
            );
        }

        // Migration 012: Add denormalized member names to transactions
        let version_12: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM schema_migrations WHERE version = 12",
                [],
                |row| row.get(0),
            )
            .unwrap_or(0);

        if version_12 == 0 {
            conn.execute("ALTER TABLE transactions ADD COLUMN payer_name TEXT", [])?;
            conn.execute("ALTER TABLE transactions ADD COLUMN payee_name TEXT", [])?;
            conn.execute("ALTER TABLE transactions ADD COLUMN created_by_name TEXT", [])?;

            // Backfill existing rows: resolve names from the members table
            conn.execute(
                "UPDATE transactions SET payer_name = COALESCE((SELECT name FROM members WHERE members.id = transactions.payer_id), 'Desconhecido') WHERE payer_name IS NULL AND payer_id IS NOT NULL",
                [],
            )?;
            conn.execute(
                "UPDATE transactions SET payee_name = COALESCE((SELECT name FROM members WHERE members.id = transactions.payee_id), 'Desconhecido') WHERE payee_name IS NULL AND payee_id IS NOT NULL",
                [],
            )?;

            let _ = conn.execute(
                "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (12, ?1)",
                [&now],
            );
        }

        // Migration 013: audit trail to track which member created/edited each transaction
        let version_13: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM schema_migrations WHERE version = 13",
                [],
                |row| row.get(0),
            )
            .unwrap_or(0);

        if version_13 == 0 {
            conn.execute("ALTER TABLE transactions ADD COLUMN created_by_member_id INTEGER", [])?;
            conn.execute("ALTER TABLE transactions ADD COLUMN updated_by_member_id INTEGER", [])?;
            conn.execute("ALTER TABLE transactions ADD COLUMN updated_by_name TEXT", [])?;

            conn.execute(
                "UPDATE transactions SET created_by_member_id = CAST(created_by AS INTEGER) WHERE created_by != 'system' AND created_by GLOB '[0-9]*'",
                [],
            )?;

            // Fix broken backfill from migration 012 (CAST("user" AS INTEGER) produced NULL)
            conn.execute(
                "UPDATE transactions SET created_by_name = COALESCE((SELECT name FROM members WHERE members.id = transactions.created_by_member_id), 'Desconhecido') WHERE created_by_name IS NULL AND created_by_member_id IS NOT NULL",
                [],
            )?;
            
            conn.execute(
                "UPDATE transactions SET created_by_name = 'Sistema' WHERE created_by = 'system' AND created_by_name IS NULL",
                [],
            )?;

            let _ = conn.execute(
                "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (13, ?1)",
                [&now],
            );
        }

        Ok(())
    }

    /// Returns the current schema version
    pub fn schema_version(&self) -> Result<i64, DatabaseError> {
        let conn = self.connection()?;

        // Check if schema_migrations table exists
        let exists: bool = conn
            .query_row(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
                [],
                |_| Ok(true),
            )
            .unwrap_or(false);

        if !exists {
            return Ok(0);
        }

        let version: i64 = conn
            .query_row(
                "SELECT COALESCE(MAX(version), 0) FROM schema_migrations",
                [],
                |row| row.get(0),
            )
            .unwrap_or(0);

        Ok(version)
    }
}

impl Default for Database {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::TempDir;

    #[test]
    fn test_database_connection() {
        let temp_dir = TempDir::new().unwrap();
        let db_path = temp_dir.path().join("test.db");

        let mut db = Database::new();
        assert!(!db.is_connected());

        db.connect(&db_path).unwrap();
        assert!(db.is_connected());

        db.disconnect();
        assert!(!db.is_connected());

        // Cleanup
        let _ = fs::remove_file(&db_path);
    }

    #[test]
    fn test_in_memory_database() {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        assert!(db.is_connected());

        // Should be able to execute queries
        let conn = db.connection().unwrap();
        let result: i64 = conn
            .query_row("SELECT 1 + 1", [], |row| row.get(0))
            .unwrap();
        assert_eq!(result, 2);
    }

    #[test]
    fn test_migrations() {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();

        // Initially no version
        assert_eq!(db.schema_version().unwrap(), 0);

        // Run migrations
        db.run_migrations().unwrap();

        // Should be at version 13 (includes migrations 008, 009, 010, 011, 012, 013)
        assert_eq!(db.schema_version().unwrap(), 13);

        // Tables should exist
        let conn = db.connection().unwrap();
        let tables: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name IN ('members', 'transactions', 'goals', 'goal_contributions', 'schema_migrations', 'notifications')",
                [],
                |row| row.get(0),
            )
            .unwrap();
        assert_eq!(tables, 6);
    }

    #[test]
    fn test_foreign_keys_enabled() {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        db.run_migrations().unwrap();

        let conn = db.connection().unwrap();
        let fk_enabled: i64 = conn
            .query_row("PRAGMA foreign_keys", [], |row| row.get(0))
            .unwrap();
        assert_eq!(fk_enabled, 1);
    }
}
