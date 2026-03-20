use crate::engine::validator::{TransactionValidationError, TransactionValidator};
use crate::models::{MemberId, Transaction, TransactionStatus, TransactionType};

/// Result of processing a transaction
#[derive(Debug, Clone)]
pub struct ProcessingResult {
    /// The processed transaction
    pub transaction: Transaction,
    /// Impact on payer's balance (in cents)
    pub payer_impact: i64,
    /// Impact on payee's balance (in cents, only for transfers)
    pub payee_impact: Option<i64>,
}

impl ProcessingResult {
    /// Creates a new processing result
    pub fn new(transaction: Transaction, payer_impact: i64, payee_impact: Option<i64>) -> Self {
        Self {
            transaction,
            payer_impact,
            payee_impact,
        }
    }

    /// Total amount moved in the system (for transfers, this is the amount)
    pub fn total_amount(&self) -> i64 {
        self.transaction.amount_cents
    }
}

/// Processes transactions before persistence
/// Calculates impacts and prepares data
pub struct TransactionProcessor {
    validator: TransactionValidator,
}

impl TransactionProcessor {
    /// Creates a new processor with default validator
    pub fn new() -> Self {
        Self {
            validator: TransactionValidator::new(),
        }
    }

    /// Creates a new processor with custom validator
    pub fn with_validator(validator: TransactionValidator) -> Self {
        Self { validator }
    }

    /// Processes a transaction, validating and calculating impacts
    pub fn process(
        &self,
        transaction: &Transaction,
    ) -> Result<ProcessingResult, TransactionValidationError> {
        // Validate the transaction
        self.validator.validate(transaction)?;

        // Calculate impacts based on transaction type
        let (payer_impact, payee_impact) = match transaction.transaction_type {
            TransactionType::Expense => {
                // Expense: payer loses money
                let impact = if transaction.status.affects_balance() {
                    -transaction.amount_cents
                } else {
                    0
                };
                (impact, None)
            }
            TransactionType::Income => {
                // Income: payer gains money
                let impact = if transaction.status.affects_balance() {
                    transaction.amount_cents
                } else {
                    0
                };
                (impact, None)
            }
            TransactionType::Transfer => {
                // Transfer: payer loses, payee gains
                let payer_impact = if transaction.status.affects_balance() {
                    -transaction.amount_cents
                } else {
                    0
                };
                let payee_impact = if transaction.status.affects_balance() {
                    transaction.amount_cents
                } else {
                    0
                };
                (payer_impact, Some(payee_impact))
            }
        };

        Ok(ProcessingResult::new(
            transaction.clone(),
            payer_impact,
            payee_impact,
        ))
    }

    /// Processes a transaction with member validation
    pub fn process_with_members(
        &self,
        transaction: &Transaction,
        valid_member_ids: &[MemberId],
    ) -> Result<ProcessingResult, TransactionValidationError> {
        // Validate with members
        self.validator
            .validate_with_members(transaction, valid_member_ids)?;

        // Process normally
        self.process(transaction)
    }

    /// Confirms a pending transaction
    /// Returns the confirmed transaction
    pub fn confirm(&self, transaction: &mut Transaction) -> Result<(), TransactionValidationError> {
        if transaction.status != TransactionStatus::Pending {
            return Err(TransactionValidationError::Unknown);
        }

        transaction.status = TransactionStatus::Confirmed;
        transaction.updated_at = chrono::Utc::now();

        Ok(())
    }

    /// Cancels a transaction
    /// Returns the cancelled transaction
    pub fn cancel(&self, transaction: &mut Transaction) -> Result<(), TransactionValidationError> {
        if transaction.status == TransactionStatus::Cancelled {
            return Err(TransactionValidationError::Unknown);
        }

        transaction.status = TransactionStatus::Cancelled;
        transaction.updated_at = chrono::Utc::now();

        Ok(())
    }
}

impl Default for TransactionProcessor {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::Local;

    fn today() -> chrono::NaiveDate {
        Local::now().naive_local().date()
    }

    #[test]
    fn test_process_expense() {
        let processor = TransactionProcessor::new();
        let tx = Transaction::expense("Mercado", 15000, 1, today(), "system");

        let result = processor.process(&tx).unwrap();
        assert_eq!(result.payer_impact, -15000);
        assert!(result.payee_impact.is_none());
        assert_eq!(result.total_amount(), 15000);
    }

    #[test]
    fn test_process_income() {
        let processor = TransactionProcessor::new();
        let tx = Transaction::income("Salário", 50000, 1, today(), "system");

        let result = processor.process(&tx).unwrap();
        assert_eq!(result.payer_impact, 50000);
        assert!(result.payee_impact.is_none());
    }

    #[test]
    fn test_process_transfer() {
        let processor = TransactionProcessor::new();
        let tx = Transaction::transfer("Empréstimo", 10000, 1, 2, today(), "system");

        let result = processor.process(&tx).unwrap();
        assert_eq!(result.payer_impact, -10000);
        assert_eq!(result.payee_impact, Some(10000));
    }

    #[test]
    fn test_process_pending_expense() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("Futuro", 10000, 1, today(), "system");
        tx.status = TransactionStatus::Pending;

        let result = processor.process(&tx).unwrap();
        assert_eq!(result.payer_impact, 0); // Pending doesn't affect balance
    }

    #[test]
    fn test_process_cancelled_expense() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("Cancelado", 10000, 1, today(), "system");
        tx.status = TransactionStatus::Cancelled;

        let result = processor.process(&tx).unwrap();
        assert_eq!(result.payer_impact, 0); // Cancelled doesn't affect balance
    }

    #[test]
    fn test_process_invalid_transaction() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("", 10000, 1, today(), "system");
        tx.description = "".to_string();

        let result = processor.process(&tx);
        assert!(result.is_err());
    }

    #[test]
    fn test_confirm_transaction() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("Futuro", 10000, 1, today(), "system");
        tx.status = TransactionStatus::Pending;

        processor.confirm(&mut tx).unwrap();
        assert_eq!(tx.status, TransactionStatus::Confirmed);
    }

    #[test]
    fn test_confirm_non_pending_fails() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("Já confirmado", 10000, 1, today(), "system");
        // Already confirmed by default

        let result = processor.confirm(&mut tx);
        assert!(result.is_err());
    }

    #[test]
    fn test_cancel_transaction() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("A cancelar", 10000, 1, today(), "system");

        processor.cancel(&mut tx).unwrap();
        assert_eq!(tx.status, TransactionStatus::Cancelled);
    }

    #[test]
    fn test_cancel_already_cancelled_fails() {
        let processor = TransactionProcessor::new();
        let mut tx = Transaction::expense("Já cancelado", 10000, 1, today(), "system");
        tx.status = TransactionStatus::Cancelled;

        let result = processor.cancel(&mut tx);
        assert!(result.is_err());
    }
}
