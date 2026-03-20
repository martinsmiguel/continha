use crate::models::{MemberId, Transaction, TransactionType};
use thiserror::Error;

/// Errors that can occur during transaction validation
#[derive(Debug, Error, Clone, PartialEq)]
pub enum TransactionValidationError {
    #[error("description is required and cannot be empty")]
    MissingDescription,

    #[error("amount must be greater than zero")]
    InvalidAmount,

    #[error("payer is required for this transaction type")]
    MissingPayer,

    #[error("payee is required for transfer transactions")]
    MissingPayee,

    #[error("transaction date is required")]
    MissingDate,

    #[error("currency is required")]
    MissingCurrency,

    #[error("created_by is required")]
    MissingCreator,

    #[error("transfer cannot have same payer and payee")]
    SelfTransfer,

    #[error("unknown validation error")]
    Unknown,
}

/// Validates transactions before they are processed or persisted
pub struct TransactionValidator;

impl TransactionValidator {
    /// Creates a new validator instance
    pub fn new() -> Self {
        Self
    }

    /// Validates a transaction and returns Ok(()) if valid
    pub fn validate(&self, transaction: &Transaction) -> Result<(), TransactionValidationError> {
        // Description must not be empty
        if transaction.description.trim().is_empty() {
            return Err(TransactionValidationError::MissingDescription);
        }

        // Amount must be positive
        if transaction.amount_cents <= 0 {
            return Err(TransactionValidationError::InvalidAmount);
        }

        // Currency must be specified
        if transaction.currency.trim().is_empty() {
            return Err(TransactionValidationError::MissingCurrency);
        }

        // Creator must be specified
        if transaction.created_by.trim().is_empty() {
            return Err(TransactionValidationError::MissingCreator);
        }

        // Payer is required for all transaction types
        if transaction.payer_id.is_none() {
            return Err(TransactionValidationError::MissingPayer);
        }

        // Transfer-specific validations
        if transaction.transaction_type == TransactionType::Transfer {
            // Payee is required for transfers
            if transaction.payee_id.is_none() {
                return Err(TransactionValidationError::MissingPayee);
            }

            // Cannot transfer to yourself
            if transaction.payer_id == transaction.payee_id {
                return Err(TransactionValidationError::SelfTransfer);
            }
        }

        // Expense/Income validations
        if transaction.transaction_type != TransactionType::Transfer {
            // Payee should not be set for non-transfers
            if transaction.payee_id.is_some() {
                // This is a warning in some systems, but we'll allow it
                // as it might indicate a "paid to" relationship
            }
        }

        Ok(())
    }

    /// Validates with a list of valid member IDs
    pub fn validate_with_members(
        &self,
        transaction: &Transaction,
        valid_member_ids: &[MemberId],
    ) -> Result<(), TransactionValidationError> {
        // First run basic validation
        self.validate(transaction)?;

        // Check that payer exists in the system
        if let Some(payer_id) = transaction.payer_id {
            if !valid_member_ids.contains(&payer_id) {
                return Err(TransactionValidationError::MissingPayer);
            }
        }

        // Check that payee exists (if specified)
        if let Some(payee_id) = transaction.payee_id {
            if !valid_member_ids.contains(&payee_id) {
                return Err(TransactionValidationError::MissingPayee);
            }
        }

        Ok(())
    }
}

impl Default for TransactionValidator {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Transaction;
    use chrono::Local;

    fn today() -> chrono::NaiveDate {
        Local::now().naive_local().date()
    }

    #[test]
    fn test_valid_expense() {
        let validator = TransactionValidator::new();
        let tx = Transaction::expense("Mercado", 15000, 1, today(), "system");
        assert!(validator.validate(&tx).is_ok());
    }

    #[test]
    fn test_missing_description() {
        let validator = TransactionValidator::new();
        let mut tx = Transaction::expense("Mercado", 15000, 1, today(), "system");
        tx.description = "".to_string();
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::MissingDescription)
        );
    }

    #[test]
    fn test_invalid_amount() {
        let validator = TransactionValidator::new();
        let tx = Transaction::expense("Test", 0, 1, today(), "system");
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::InvalidAmount)
        );

        let tx2 = Transaction::expense("Test", -100, 1, today(), "system");
        assert_eq!(
            validator.validate(&tx2),
            Err(TransactionValidationError::InvalidAmount)
        );
    }

    #[test]
    fn test_missing_payer() {
        let validator = TransactionValidator::new();
        let mut tx = Transaction::expense("Test", 10000, 1, today(), "system");
        tx.payer_id = None;
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::MissingPayer)
        );
    }

    #[test]
    fn test_transfer_missing_payee() {
        let validator = TransactionValidator::new();
        let mut tx = Transaction::transfer("Pagamento", 5000, 1, 2, today(), "system");
        tx.payee_id = None;
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::MissingPayee)
        );
    }

    #[test]
    fn test_self_transfer() {
        let validator = TransactionValidator::new();
        let tx = Transaction::transfer("Auto-pagamento", 5000, 1, 1, today(), "system");
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::SelfTransfer)
        );
    }

    #[test]
    fn test_valid_transfer() {
        let validator = TransactionValidator::new();
        let tx = Transaction::transfer("Empréstimo", 5000, 1, 2, today(), "system");
        assert!(validator.validate(&tx).is_ok());
    }

    #[test]
    fn test_missing_creator() {
        let validator = TransactionValidator::new();
        let mut tx = Transaction::expense("Test", 10000, 1, today(), "system");
        tx.created_by = "".to_string();
        assert_eq!(
            validator.validate(&tx),
            Err(TransactionValidationError::MissingCreator)
        );
    }

    #[test]
    fn test_validate_with_members() {
        let validator = TransactionValidator::new();
        let valid_members = vec![1, 2, 3];

        // Valid member
        let tx = Transaction::expense("Test", 10000, 1, today(), "system");
        assert!(validator.validate_with_members(&tx, &valid_members).is_ok());

        // Invalid payer
        let tx2 = Transaction::expense("Test", 10000, 999, today(), "system");
        assert_eq!(
            validator.validate_with_members(&tx2, &valid_members),
            Err(TransactionValidationError::MissingPayer)
        );

        // Invalid payee in transfer
        let tx3 = Transaction::transfer("Test", 10000, 1, 999, today(), "system");
        assert_eq!(
            validator.validate_with_members(&tx3, &valid_members),
            Err(TransactionValidationError::MissingPayee)
        );
    }
}
