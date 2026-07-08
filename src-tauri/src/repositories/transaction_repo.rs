use chrono::{DateTime, NaiveDate, Utc};
use rusqlite::params;

use crate::models::{
    MemberId, PaymentMethod, Transaction, TransactionId, TransactionStatus, TransactionType,
};
use crate::repositories::database::DatabaseError;

/// Repository for transaction CRUD operations
pub struct TransactionRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> TransactionRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    fn resolve_names(&mut self, transaction: &mut Transaction) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        if let Some(payer_id) = transaction.payer_id {
            if transaction.payer_name.is_none() {
                transaction.payer_name = conn
                    .query_row(
                        "SELECT name FROM members WHERE id = ?1",
                        params![payer_id],
                        |row| row.get(0),
                    )
                    .ok();
            }
        }

        if let Some(payee_id) = transaction.payee_id {
            if transaction.payee_name.is_none() {
                transaction.payee_name = conn
                    .query_row(
                        "SELECT name FROM members WHERE id = ?1",
                        params![payee_id],
                        |row| row.get(0),
                    )
                    .ok();
            }
        }

        if transaction.created_by_name.is_none() {
            if let Some(member_id) = transaction.created_by_member_id {
                transaction.created_by_name = conn
                    .query_row(
                        "SELECT name FROM members WHERE id = ?1",
                        params![member_id],
                        |row| row.get(0),
                    )
                    .ok();
            } else if transaction.created_by == "system" {
                transaction.created_by_name = Some("Sistema".to_string());
            }
        }

        if let Some(member_id) = transaction.updated_by_member_id {
            if transaction.updated_by_name.is_none() {
                transaction.updated_by_name = conn
                    .query_row(
                        "SELECT name FROM members WHERE id = ?1",
                        params![member_id],
                        |row| row.get(0),
                    )
                    .ok();
            }
        }

        Ok(())
    }

    /// Creates a new transaction in the database
    pub fn create(&mut self, transaction: &Transaction) -> Result<TransactionId, DatabaseError> {
        let mut tx = transaction.clone();
        self.resolve_names(&mut tx)?;

        let conn = self.db.connection()?;
        let now = Utc::now();

        conn.execute(
            "INSERT INTO transactions (
                description, amount_cents, currency, type, status,
                payer_id, payer_name, payee_id, payee_name, payment_method,
                transaction_date, created_at, updated_at, created_by,
                created_by_name, created_by_member_id, updated_by_member_id, updated_by_name, notes
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19)",
            params![
                transaction.description,
                transaction.amount_cents,
                transaction.currency,
                transaction_type_to_string(&transaction.transaction_type),
                transaction_status_to_string(&transaction.status),
                transaction.payer_id,
                transaction.payer_name,
                transaction.payee_id,
                transaction.payee_name,
                transaction.payment_method.map(payment_method_to_string),
                transaction.transaction_date.to_string(),
                now.to_rfc3339(),
                now.to_rfc3339(),
                transaction.created_by,
                transaction.created_by_name,
                transaction.created_by_member_id,
                transaction.updated_by_member_id,
                transaction.updated_by_name,
                transaction.notes,
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Finds a transaction by ID
    pub fn find_by_id(&self, id: TransactionId) -> Result<Option<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions WHERE id = ?1",
        )?;

        let transaction = stmt.query_row([id], Self::map_row_to_transaction);

        match transaction {
            Ok(tx) => Ok(Some(tx)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds all transactions
    pub fn find_all(&self) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map([], Self::map_row_to_transaction)?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds transactions by member (as payer or payee)
    pub fn find_by_member(&self, member_id: MemberId) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions
             WHERE payer_id = ?1 OR payee_id = ?1
             ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map([member_id], Self::map_row_to_transaction)?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds transactions by payer
    pub fn find_by_payer(&self, payer_id: MemberId) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions
             WHERE payer_id = ?1
             ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map([payer_id], Self::map_row_to_transaction)?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds transactions by status
    pub fn find_by_status(
        &self,
        status: TransactionStatus,
    ) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;
        let status_str = transaction_status_to_string(&status);

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions
             WHERE status = ?1
             ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map([status_str], Self::map_row_to_transaction)?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds transactions by type
    pub fn find_by_type(
        &self,
        transaction_type: TransactionType,
    ) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;
        let type_str = transaction_type_to_string(&transaction_type);

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions
             WHERE type = ?1
             ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map([type_str], Self::map_row_to_transaction)?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds transactions within a date range
    pub fn find_by_date_range(
        &self,
        start_date: NaiveDate,
        end_date: NaiveDate,
    ) -> Result<Vec<Transaction>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, description, amount_cents, currency, type, status,
                    payer_id, payer_name, payee_id, payee_name, payment_method,
                    transaction_date, created_at, updated_at, created_by, created_by_name,
                    created_by_member_id, updated_by_member_id, updated_by_name, notes
             FROM transactions
             WHERE transaction_date >= ?1 AND transaction_date <= ?2
             ORDER BY transaction_date DESC, created_at DESC",
        )?;

        let transactions = stmt.query_map(
            params![start_date.to_string(), end_date.to_string()],
            Self::map_row_to_transaction,
        )?;

        transactions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Updates an existing transaction
    pub fn update(&mut self, transaction: &Transaction) -> Result<(), DatabaseError> {
        let mut tx = transaction.clone();
        self.resolve_names(&mut tx)?;

        let conn = self.db.connection()?;
        let now = Utc::now();

        conn.execute(
            "UPDATE transactions SET
                description = ?1,
                amount_cents = ?2,
                currency = ?3,
                type = ?4,
                status = ?5,
                payer_id = ?6,
                payer_name = ?7,
                payee_id = ?8,
                payee_name = ?9,
                payment_method = ?10,
                transaction_date = ?11,
                updated_at = ?12,
                updated_by_member_id = ?13,
                updated_by_name = ?14,
                notes = ?15
             WHERE id = ?16",
            params![
                tx.description,
                tx.amount_cents,
                tx.currency,
                transaction_type_to_string(&tx.transaction_type),
                transaction_status_to_string(&tx.status),
                tx.payer_id,
                tx.payer_name,
                tx.payee_id,
                tx.payee_name,
                tx.payment_method.map(payment_method_to_string),
                tx.transaction_date.to_string(),
                now.to_rfc3339(),
                tx.updated_by_member_id,
                tx.updated_by_name,
                tx.notes,
                tx.id,
            ],
        )?;

        Ok(())
    }

    /// Deletes a transaction (hard delete)
    pub fn delete(&mut self, id: TransactionId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute("DELETE FROM transactions WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Returns the count of all transactions
    pub fn count(&self) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 =
            conn.query_row("SELECT COUNT(*) FROM transactions", [], |row| row.get(0))?;

        Ok(count)
    }

    /// Maps a database row to a Transaction struct
    fn map_row_to_transaction(row: &rusqlite::Row) -> Result<Transaction, rusqlite::Error> {
        let created_at_str: String = row.get(12)?;
        let updated_at_str: String = row.get(13)?;
        let transaction_date_str: String = row.get(11)?;

        let created_at = DateTime::parse_from_rfc3339(&created_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    12,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let updated_at = DateTime::parse_from_rfc3339(&updated_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    13,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let transaction_date = NaiveDate::parse_from_str(&transaction_date_str, "%Y-%m-%d")
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    11,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let payment_method: Option<String> = row.get(10)?;

        Ok(Transaction {
            id: row.get(0)?,
            description: row.get(1)?,
            amount_cents: row.get(2)?,
            currency: row.get(3)?,
            transaction_type: string_to_transaction_type(&row.get::<_, String>(4)?),
            status: string_to_transaction_status(&row.get::<_, String>(5)?),
            payer_id: row.get(6)?,
            payer_name: row.get(7)?,
            payee_id: row.get(8)?,
            payee_name: row.get(9)?,
            payment_method: payment_method.as_deref().map(string_to_payment_method),
            transaction_date,
            created_at,
            updated_at,
            created_by: row.get(14)?,
            created_by_name: row.get(15)?,
            created_by_member_id: row.get(16)?,
            updated_by_member_id: row.get(17)?,
            updated_by_name: row.get(18)?,
            notes: row.get(19)?,
        })
    }
}

// Helper functions for type conversions
fn transaction_type_to_string(t: &TransactionType) -> String {
    match t {
        TransactionType::Expense => "expense".to_string(),
        TransactionType::Income => "income".to_string(),
        TransactionType::Transfer => "transfer".to_string(),
    }
}

fn transaction_status_to_string(s: &TransactionStatus) -> String {
    match s {
        TransactionStatus::Pending => "pending".to_string(),
        TransactionStatus::Confirmed => "confirmed".to_string(),
        TransactionStatus::Cancelled => "cancelled".to_string(),
    }
}

fn payment_method_to_string(p: PaymentMethod) -> String {
    match p {
        PaymentMethod::Cash => "cash".to_string(),
        PaymentMethod::Debit => "debit".to_string(),
        PaymentMethod::Credit => "credit".to_string(),
        PaymentMethod::Transfer => "transfer".to_string(),
        PaymentMethod::Other => "other".to_string(),
    }
}

fn string_to_transaction_type(s: &str) -> TransactionType {
    match s {
        "income" => TransactionType::Income,
        "transfer" => TransactionType::Transfer,
        _ => TransactionType::Expense,
    }
}

fn string_to_transaction_status(s: &str) -> TransactionStatus {
    match s {
        "pending" => TransactionStatus::Pending,
        "cancelled" => TransactionStatus::Cancelled,
        _ => TransactionStatus::Confirmed,
    }
}

fn string_to_payment_method(s: &str) -> PaymentMethod {
    match s {
        "cash" => PaymentMethod::Cash,
        "debit" => PaymentMethod::Debit,
        "credit" => PaymentMethod::Credit,
        "transfer" => PaymentMethod::Transfer,
        _ => PaymentMethod::Other,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::repositories::database::Database;
    use chrono::Local;

    fn today() -> NaiveDate {
        Local::now().naive_local().date()
    }

    fn setup_db() -> Database {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        db.run_migrations().unwrap();
        db
    }

    fn create_test_member(db: &mut Database, id: i64, name: &str) {
        use crate::models::Member;
        use crate::repositories::MemberRepository;

        let mut member = Member::new(name);
        member.id = id;
        let mut repo = MemberRepository::new(db);
        repo.create(&member).unwrap();
    }

    #[test]
    fn test_create_and_find() {
        let mut db = setup_db();
        create_test_member(&mut db, 1, "João");
        let mut repo = TransactionRepository::new(&mut db);

        let tx = Transaction::expense("Mercado", 15000, 1, today(), Some(1));
        let id = repo.create(&tx).unwrap();

        let found = repo.find_by_id(id).unwrap();
        assert!(found.is_some());
        let found = found.unwrap();
        assert_eq!(found.description, "Mercado");
        assert_eq!(found.amount_cents, 15000);
        assert_eq!(found.id, id);
    }

    #[test]
    fn test_find_by_payer() {
        let mut db = setup_db();
        create_test_member(&mut db, 1, "João");
        create_test_member(&mut db, 2, "Maria");
        let mut repo = TransactionRepository::new(&mut db);

        let tx1 = Transaction::expense("Mercado", 15000, 1, today(), Some(1));
        let tx2 = Transaction::income("Salário", 50000, 1, today(), Some(1));
        let tx3 = Transaction::expense("Aluguel", 20000, 2, today(), Some(2));

        repo.create(&tx1).unwrap();
        repo.create(&tx2).unwrap();
        repo.create(&tx3).unwrap();

        let payer1_txs = repo.find_by_payer(1).unwrap();
        assert_eq!(payer1_txs.len(), 2);

        let payer2_txs = repo.find_by_payer(2).unwrap();
        assert_eq!(payer2_txs.len(), 1);
    }

    #[test]
    fn test_find_by_status() {
        let mut db = setup_db();
        create_test_member(&mut db, 1, "João");
        let mut repo = TransactionRepository::new(&mut db);

        let mut tx1 = Transaction::expense("Futuro", 10000, 1, today(), Some(1));
        tx1.status = TransactionStatus::Pending;

        let tx2 = Transaction::expense("Passado", 20000, 1, today(), Some(1));

        repo.create(&tx1).unwrap();
        repo.create(&tx2).unwrap();

        let pending = repo.find_by_status(TransactionStatus::Pending).unwrap();
        assert_eq!(pending.len(), 1);
        assert_eq!(pending[0].amount_cents, 10000);

        let confirmed = repo.find_by_status(TransactionStatus::Confirmed).unwrap();
        assert_eq!(confirmed.len(), 1);
        assert_eq!(confirmed[0].amount_cents, 20000);
    }

    #[test]
    fn test_update() {
        let mut db = setup_db();
        create_test_member(&mut db, 1, "João");
        let mut repo = TransactionRepository::new(&mut db);

        let mut tx = Transaction::expense("Original", 10000, 1, today(), Some(1));
        let id = repo.create(&tx).unwrap();

        tx.id = id;
        tx.description = "Atualizado".to_string();
        tx.amount_cents = 20000;

        repo.update(&tx).unwrap();

        let updated = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(updated.description, "Atualizado");
        assert_eq!(updated.amount_cents, 20000);
    }

    #[test]
    fn test_find_by_date_range() {
        let mut db = setup_db();
        create_test_member(&mut db, 1, "João");
        let mut repo = TransactionRepository::new(&mut db);

        let date1 = NaiveDate::from_ymd_opt(2024, 1, 1).unwrap();
        let date2 = NaiveDate::from_ymd_opt(2024, 1, 15).unwrap();
        let date3 = NaiveDate::from_ymd_opt(2024, 2, 1).unwrap();

        let tx1 = Transaction::expense("Jan 1", 10000, 1, date1, Some(1));
        let tx2 = Transaction::expense("Jan 15", 20000, 1, date2, Some(1));
        let tx3 = Transaction::expense("Feb 1", 30000, 1, date3, Some(1));

        repo.create(&tx1).unwrap();
        repo.create(&tx2).unwrap();
        repo.create(&tx3).unwrap();

        let january = repo
            .find_by_date_range(
                NaiveDate::from_ymd_opt(2024, 1, 1).unwrap(),
                NaiveDate::from_ymd_opt(2024, 1, 31).unwrap(),
            )
            .unwrap();
        assert_eq!(january.len(), 2);

        let february = repo
            .find_by_date_range(
                NaiveDate::from_ymd_opt(2024, 2, 1).unwrap(),
                NaiveDate::from_ymd_opt(2024, 2, 29).unwrap(),
            )
            .unwrap();
        assert_eq!(february.len(), 1);
    }
}
