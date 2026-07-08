use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};

use super::MemberId;

/// Unique identifier for a transaction
pub type TransactionId = i64;

/// Type of financial transaction
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TransactionType {
    /// Money spent (debit from payer)
    Expense,
    /// Money received (credit to payer)
    Income,
    /// Money transferred between members
    Transfer,
}

impl TransactionType {
    /// Returns true if this transaction type requires a payee
    pub fn requires_payee(&self) -> bool {
        matches!(self, TransactionType::Transfer)
    }

    /// Returns the sign multiplier for balance calculations
    /// Expense: -1, Income: +1, Transfer: 0 (handled separately)
    pub fn balance_sign(&self) -> i32 {
        match self {
            TransactionType::Expense => -1,
            TransactionType::Income => 1,
            TransactionType::Transfer => 0,
        }
    }
}

/// Status of a transaction in the system
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TransactionStatus {
    /// Transaction is planned but not executed
    Pending,
    /// Transaction is confirmed and affects balance
    Confirmed,
    /// Transaction was cancelled/reversed
    Cancelled,
}

impl TransactionStatus {
    /// Returns true if this status affects the available balance
    pub fn affects_balance(&self) -> bool {
        matches!(self, TransactionStatus::Confirmed)
    }

    /// Returns true if this status represents future commitment
    pub fn is_commitment(&self) -> bool {
        matches!(self, TransactionStatus::Pending)
    }
}

/// Method of payment used in a transaction
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PaymentMethod {
    Cash,
    Debit,
    Credit,
    Transfer,
    Other,
}

/// Represents a financial transaction in the system
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transaction {
    pub id: TransactionId,
    pub description: String,
    /// Amount in cents (e.g., R$ 150.00 = 15000)
    pub amount_cents: i64,
    pub currency: String,
    pub transaction_type: TransactionType,
    pub status: TransactionStatus,
    /// Member who paid/received (required)
    pub payer_id: Option<MemberId>,
    /// Denormalized name of the payer at time of transaction
    pub payer_name: Option<String>,
    /// Member who received (required for transfers)
    pub payee_id: Option<MemberId>,
    /// Denormalized name of the payee at time of transaction
    pub payee_name: Option<String>,
    pub payment_method: Option<PaymentMethod>,
    /// Date when the transaction occurred
    pub transaction_date: NaiveDate,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    /// Identifier of who created this transaction ("user" or "system")
    pub created_by: String,
    /// Member ID who created this transaction (null for system-generated)
    pub created_by_member_id: Option<MemberId>,
    /// Denormalized name of who created this transaction
    pub created_by_name: Option<String>,
    /// Member ID who last edited this transaction
    pub updated_by_member_id: Option<MemberId>,
    /// Denormalized name of who last edited this transaction
    pub updated_by_name: Option<String>,
    pub notes: Option<String>,
}

impl Transaction {
    /// Creates a new expense transaction
    pub fn expense(
        description: impl Into<String>,
        amount_cents: i64,
        payer_id: MemberId,
        transaction_date: NaiveDate,
        created_by_member_id: Option<MemberId>,
    ) -> Self {
        let now = Utc::now();
        Self {
            id: 0,
            description: description.into(),
            amount_cents,
            currency: "BRL".to_string(),
            transaction_type: TransactionType::Expense,
            status: TransactionStatus::Confirmed,
            payer_id: Some(payer_id),
            payer_name: None,
            payee_id: None,
            payee_name: None,
            payment_method: None,
            transaction_date,
            created_at: now,
            updated_at: now,
            created_by: if created_by_member_id.is_some() {
                "user".to_string()
            } else {
                "system".to_string()
            },
            created_by_member_id,
            created_by_name: None,
            updated_by_member_id: None,
            updated_by_name: None,
            notes: None,
        }
    }

    /// Creates a new income transaction
    pub fn income(
        description: impl Into<String>,
        amount_cents: i64,
        payer_id: MemberId,
        transaction_date: NaiveDate,
        created_by_member_id: Option<MemberId>,
    ) -> Self {
        let mut tx = Self::expense(
            description,
            amount_cents,
            payer_id,
            transaction_date,
            created_by_member_id,
        );
        tx.transaction_type = TransactionType::Income;
        tx
    }

    /// Creates a new transfer transaction
    pub fn transfer(
        description: impl Into<String>,
        amount_cents: i64,
        payer_id: MemberId,
        payee_id: MemberId,
        transaction_date: NaiveDate,
        created_by_member_id: Option<MemberId>,
    ) -> Self {
        let mut tx = Self::expense(
            description,
            amount_cents,
            payer_id,
            transaction_date,
            created_by_member_id,
        );
        tx.transaction_type = TransactionType::Transfer;
        tx.payee_id = Some(payee_id);
        tx
    }

    /// Converts cents to decimal amount (e.g., 15000 -> 150.00)
    pub fn amount_decimal(&self) -> f64 {
        self.amount_cents as f64 / 100.0
    }

    /// Calculates the impact on a specific member's balance
    /// Returns the amount in cents (positive = credit, negative = debit)
    pub fn impact_on_member(&self, member_id: MemberId) -> i64 {
        if self.status != TransactionStatus::Confirmed {
            return 0;
        }

        match self.transaction_type {
            TransactionType::Expense => {
                if self.payer_id == Some(member_id) {
                    -self.amount_cents
                } else {
                    0
                }
            }
            TransactionType::Income => {
                if self.payer_id == Some(member_id) {
                    self.amount_cents
                } else {
                    0
                }
            }
            TransactionType::Transfer => {
                if self.payer_id == Some(member_id) {
                    -self.amount_cents
                } else if self.payee_id == Some(member_id) {
                    self.amount_cents
                } else {
                    0
                }
            }
        }
    }

    /// Returns true if the transaction is valid
    pub fn is_valid(&self) -> bool {
        // Amount must be positive
        if self.amount_cents <= 0 {
            return false;
        }

        // Transfer requires payee
        if self.transaction_type == TransactionType::Transfer && self.payee_id.is_none() {
            return false;
        }

        // Expense/Income requires payer
        if self.transaction_type != TransactionType::Transfer && self.payer_id.is_none() {
            return false;
        }

        true
    }

    /// Returns true if this transaction is in a pending state
    pub fn is_pending(&self) -> bool {
        self.status == TransactionStatus::Pending
    }

    /// Returns true if this transaction is confirmed
    pub fn is_confirmed(&self) -> bool {
        self.status == TransactionStatus::Confirmed
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::Local;

    fn today() -> NaiveDate {
        Local::now().naive_local().date()
    }

    #[test]
    fn test_expense_creation() {
        let tx = Transaction::expense("Mercado", 15000, 1, today(), Some(1));
        assert_eq!(tx.description, "Mercado");
        assert_eq!(tx.amount_cents, 15000);
        assert_eq!(tx.transaction_type, TransactionType::Expense);
        assert_eq!(tx.status, TransactionStatus::Confirmed);
        assert_eq!(tx.payer_id, Some(1));
        assert!(tx.payee_id.is_none());
        assert_eq!(tx.created_by_member_id, Some(1));
        assert_eq!(tx.created_by, "user");
    }

    #[test]
    fn test_system_transaction() {
        let tx = Transaction::expense("Sistema", 100, 1, today(), None);
        assert_eq!(tx.created_by_member_id, None);
        assert_eq!(tx.created_by, "system");
    }

    #[test]
    fn test_transfer_requires_payee() {
        let tx = Transaction::transfer("Empréstimo", 5000, 1, 2, today(), Some(1));
        assert_eq!(tx.transaction_type, TransactionType::Transfer);
        assert_eq!(tx.payee_id, Some(2));
    }

    #[test]
    fn test_amount_decimal() {
        let tx = Transaction::expense("Test", 15050, 1, today(), Some(1));
        assert_eq!(tx.amount_decimal(), 150.50);
    }

    #[test]
    fn test_impact_on_member() {
        let tx = Transaction::expense("Mercado", 10000, 1, today(), Some(1));
        assert_eq!(tx.impact_on_member(1), -10000); // Payer loses money
        assert_eq!(tx.impact_on_member(2), 0); // Other member unaffected

        let tx2 = Transaction::income("Salário", 50000, 1, today(), Some(1));
        assert_eq!(tx2.impact_on_member(1), 50000); // Payer gains money

        let tx3 = Transaction::transfer("Pagamento", 10000, 1, 2, today(), Some(1));
        assert_eq!(tx3.impact_on_member(1), -10000); // Payer loses
        assert_eq!(tx3.impact_on_member(2), 10000); // Payee gains
    }

    #[test]
    fn test_pending_no_impact() {
        let mut tx = Transaction::expense("Futuro", 10000, 1, today(), None);
        tx.status = TransactionStatus::Pending;
        assert_eq!(tx.impact_on_member(1), 0); // Pending doesn't affect balance
    }

    #[test]
    fn test_validation() {
        let tx = Transaction::expense("Válido", 10000, 1, today(), Some(1));
        assert!(tx.is_valid());

        let tx2 = Transaction::expense("Inválido", -100, 1, today(), Some(1));
        assert!(!tx2.is_valid()); // Negative amount

        let mut tx3 = Transaction::transfer("Inválido", 10000, 1, 2, today(), Some(1));
        tx3.payee_id = None;
        assert!(!tx3.is_valid()); // Transfer without payee
    }
}
