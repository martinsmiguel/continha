use chrono::NaiveDate;

use crate::commands::member_cmds::CommandError;
use crate::engine::{
    LiquidityCalculator, LiquidityState, TransactionProcessor, TransactionValidator,
};
use crate::models::{
    MemberId, PaymentMethod, Transaction, TransactionId, TransactionStatus, TransactionType,
};
use crate::repositories::TransactionRepository;
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

/// Request to create a new transaction
#[derive(Debug, Clone, Deserialize)]
pub struct CreateTransactionRequest {
    pub description: String,
    pub amount_cents: i64,
    pub transaction_type: String,
    pub payer_id: MemberId,
    pub payee_id: Option<MemberId>,
    pub payment_method: Option<String>,
    pub transaction_date: String,
    pub status: Option<String>,
    pub created_by_member_id: Option<MemberId>,
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct UpdateTransactionRequest {
    pub id: TransactionId,
    pub description: Option<String>,
    pub amount_cents: Option<i64>,
    pub payer_id: Option<MemberId>,
    pub payee_id: Option<MemberId>,
    pub payment_method: Option<String>,
    pub transaction_date: Option<String>,
    pub updated_by_member_id: Option<MemberId>,
    pub notes: Option<String>,
}

/// Response containing transaction data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TransactionResponse {
    pub id: TransactionId,
    pub description: String,
    pub amount_cents: i64,
    pub currency: String,
    pub transaction_type: String,
    pub status: String,
    pub payer_id: Option<MemberId>,
    pub payer_name: Option<String>,
    pub payee_id: Option<MemberId>,
    pub payee_name: Option<String>,
    pub payment_method: Option<String>,
    pub transaction_date: String,
    pub created_at: String,
    pub updated_at: String,
    pub created_by: String,
    pub created_by_name: Option<String>,
    pub created_by_member_id: Option<MemberId>,
    pub updated_by_member_id: Option<MemberId>,
    pub updated_by_name: Option<String>,
    pub notes: Option<String>,
}

impl From<Transaction> for TransactionResponse {
    fn from(tx: Transaction) -> Self {
        Self {
            id: tx.id,
            description: tx.description,
            amount_cents: tx.amount_cents,
            currency: tx.currency,
            transaction_type: match tx.transaction_type {
                TransactionType::Expense => "expense".to_string(),
                TransactionType::Income => "income".to_string(),
                TransactionType::Transfer => "transfer".to_string(),
            },
            status: match tx.status {
                TransactionStatus::Pending => "pending".to_string(),
                TransactionStatus::Confirmed => "confirmed".to_string(),
                TransactionStatus::Cancelled => "cancelled".to_string(),
            },
            payer_id: tx.payer_id,
            payer_name: tx.payer_name,
            payee_id: tx.payee_id,
            payee_name: tx.payee_name,
            payment_method: tx.payment_method.map(|p| match p {
                PaymentMethod::Cash => "cash".to_string(),
                PaymentMethod::Debit => "debit".to_string(),
                PaymentMethod::Credit => "credit".to_string(),
                PaymentMethod::Transfer => "transfer".to_string(),
                PaymentMethod::Other => "other".to_string(),
            }),
            transaction_date: tx.transaction_date.to_string(),
            created_at: tx.created_at.to_rfc3339(),
            updated_at: tx.updated_at.to_rfc3339(),
            created_by: tx.created_by,
            created_by_name: tx.created_by_name,
            created_by_member_id: tx.created_by_member_id,
            updated_by_member_id: tx.updated_by_member_id,
            updated_by_name: tx.updated_by_name,
            notes: tx.notes,
        }
    }
}

/// Response containing liquidity information
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LiquidityResponse {
    pub total_income: i64,
    pub total_expenses: i64,
    pub available_balance: i64,
    pub pending_credits: i64,
    pub pending_debits: i64,
    pub future_commitments: i64,
    pub real_liquidity: i64,
    pub is_solvent: bool,
}

impl From<LiquidityState> for LiquidityResponse {
    fn from(state: LiquidityState) -> Self {
        Self {
            total_income: state.total_income,
            total_expenses: state.total_expenses,
            available_balance: state.available_balance(),
            pending_credits: state.pending_credits,
            pending_debits: state.pending_debits,
            future_commitments: state.future_commitments(),
            real_liquidity: state.real_liquidity(),
            is_solvent: state.is_solvent(),
        }
    }
}

/// Creates a new transaction
#[tauri::command]
pub fn create_transaction(
    state: State<'_, AppState>,
    request: CreateTransactionRequest,
) -> Result<TransactionResponse, CommandError> {
    let mut db = state.db.lock()?;
    let mut tx_repo = TransactionRepository::new(&mut db);

    // Parse transaction type
    let transaction_type = match request.transaction_type.as_str() {
        "income" => TransactionType::Income,
        "transfer" => TransactionType::Transfer,
        _ => TransactionType::Expense,
    };

    // Parse transaction date
    let transaction_date = NaiveDate::parse_from_str(&request.transaction_date, "%Y-%m-%d")
        .map_err(|e| CommandError {
            message: format!("Invalid date format: {}", e),
            code: "INVALID_DATE".to_string(),
        })?;

    // Parse payment method
    let payment_method = request.payment_method.as_ref().map(|pm| match pm.as_str() {
        "cash" => PaymentMethod::Cash,
        "debit" => PaymentMethod::Debit,
        "credit" => PaymentMethod::Credit,
        "transfer" => PaymentMethod::Transfer,
        _ => PaymentMethod::Other,
    });

    // Parse status
    let status = request
        .status
        .as_ref()
        .map_or(TransactionStatus::Confirmed, |s| match s.as_str() {
            "pending" => TransactionStatus::Pending,
            "cancelled" => TransactionStatus::Cancelled,
            _ => TransactionStatus::Confirmed,
        });

    // Create transaction based on type
    let mut transaction = match transaction_type {
        TransactionType::Expense => Transaction::expense(
            &request.description,
            request.amount_cents,
            request.payer_id,
            transaction_date,
            request.created_by_member_id,
        ),
        TransactionType::Income => Transaction::income(
            &request.description,
            request.amount_cents,
            request.payer_id,
            transaction_date,
            request.created_by_member_id,
        ),
        TransactionType::Transfer => {
            let payee_id = request.payee_id.ok_or(CommandError {
                message: "Payee is required for transfers".to_string(),
                code: "MISSING_PAYEE".to_string(),
            })?;
            Transaction::transfer(
                &request.description,
                request.amount_cents,
                request.payer_id,
                payee_id,
                transaction_date,
                request.created_by_member_id,
            )
        }
    };

    transaction.status = status;
    transaction.payment_method = payment_method;
    transaction.notes = request.notes;

    // Validate before saving
    let validator = TransactionValidator::new();
    validator.validate(&transaction).map_err(|e| CommandError {
        message: e.to_string(),
        code: "VALIDATION_ERROR".to_string(),
    })?;

    let id = tx_repo.create(&transaction)?;
    let mut created_tx = transaction;
    created_tx.id = id;

    Ok(TransactionResponse::from(created_tx))
}

/// Gets a transaction by ID
#[tauri::command]
pub fn get_transaction(
    state: State<'_, AppState>,
    id: TransactionId,
) -> Result<Option<TransactionResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transaction = tx_repo.find_by_id(id)?;
    Ok(transaction.map(TransactionResponse::from))
}

/// Gets all transactions
#[tauri::command]
pub fn list_transactions(
    state: State<'_, AppState>,
) -> Result<Vec<TransactionResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transactions = tx_repo.find_all()?;
    Ok(transactions
        .into_iter()
        .map(TransactionResponse::from)
        .collect())
}

/// Gets transactions by member ID
#[tauri::command]
pub fn list_transactions_by_member(
    state: State<'_, AppState>,
    member_id: MemberId,
) -> Result<Vec<TransactionResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transactions = tx_repo.find_by_member(member_id)?;
    Ok(transactions
        .into_iter()
        .map(TransactionResponse::from)
        .collect())
}

/// Gets transactions by status
#[tauri::command]
pub fn list_transactions_by_status(
    state: State<'_, AppState>,
    status: String,
) -> Result<Vec<TransactionResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let tx_status = match status.as_str() {
        "pending" => TransactionStatus::Pending,
        "cancelled" => TransactionStatus::Cancelled,
        _ => TransactionStatus::Confirmed,
    };

    let transactions = tx_repo.find_by_status(tx_status)?;
    Ok(transactions
        .into_iter()
        .map(TransactionResponse::from)
        .collect())
}

/// Gets transactions within a date range
#[tauri::command]
pub fn list_transactions_by_date_range(
    state: State<'_, AppState>,
    start_date: String,
    end_date: String,
) -> Result<Vec<TransactionResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let start = NaiveDate::parse_from_str(&start_date, "%Y-%m-%d").map_err(|e| CommandError {
        message: format!("Invalid start date: {}", e),
        code: "INVALID_DATE".to_string(),
    })?;

    let end = NaiveDate::parse_from_str(&end_date, "%Y-%m-%d").map_err(|e| CommandError {
        message: format!("Invalid end date: {}", e),
        code: "INVALID_DATE".to_string(),
    })?;

    let transactions = tx_repo.find_by_date_range(start, end)?;
    Ok(transactions
        .into_iter()
        .map(TransactionResponse::from)
        .collect())
}

#[tauri::command]
pub fn update_transaction(
    state: State<'_, AppState>,
    request: UpdateTransactionRequest,
) -> Result<TransactionResponse, CommandError> {
    let mut db = state.db.lock()?;
    let mut tx_repo = TransactionRepository::new(&mut db);

    let mut transaction = tx_repo.find_by_id(request.id)?.ok_or(CommandError {
        message: "Transaction not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    if let Some(description) = request.description {
        transaction.description = description;
    }

    if let Some(amount_cents) = request.amount_cents {
        transaction.amount_cents = amount_cents;
    }

    if let Some(payer_id) = request.payer_id {
        transaction.payer_id = Some(payer_id);
        transaction.payer_name = None;
    }

    if request.payee_id.is_some() {
        transaction.payee_id = request.payee_id;
        transaction.payee_name = None;
    }

    if let Some(payment_method) = request.payment_method {
        transaction.payment_method = Some(match payment_method.as_str() {
            "cash" => PaymentMethod::Cash,
            "debit" => PaymentMethod::Debit,
            "credit" => PaymentMethod::Credit,
            "transfer" => PaymentMethod::Transfer,
            _ => PaymentMethod::Other,
        });
    }

    if let Some(transaction_date) = request.transaction_date {
        transaction.transaction_date =
            NaiveDate::parse_from_str(&transaction_date, "%Y-%m-%d").map_err(|e| {
                CommandError {
                    message: format!("Invalid date: {}", e),
                    code: "INVALID_DATE".to_string(),
                }
            })?;
    }

    if let Some(updated_by_member_id) = request.updated_by_member_id {
        transaction.updated_by_member_id = Some(updated_by_member_id);
        transaction.updated_by_name = None;
    }

    if let Some(notes) = request.notes {
        transaction.notes = Some(notes);
    }

    transaction.updated_at = chrono::Utc::now();

    let validator = TransactionValidator::new();
    validator.validate(&transaction).map_err(|e| CommandError {
        message: e.to_string(),
        code: "VALIDATION_ERROR".to_string(),
    })?;

    tx_repo.update(&transaction)?;
    Ok(TransactionResponse::from(transaction))
}

/// Deletes a transaction
#[tauri::command]
pub fn delete_transaction(
    state: State<'_, AppState>,
    id: TransactionId,
) -> Result<(), CommandError> {
    let mut db = state.db.lock()?;
    let mut tx_repo = TransactionRepository::new(&mut db);

    tx_repo.delete(id)?;
    Ok(())
}

/// Confirms a pending transaction
#[tauri::command]
pub fn confirm_transaction(
    state: State<'_, AppState>,
    id: TransactionId,
) -> Result<TransactionResponse, CommandError> {
    let mut db = state.db.lock()?;
    let mut tx_repo = TransactionRepository::new(&mut db);

    let mut transaction = tx_repo.find_by_id(id)?.ok_or(CommandError {
        message: "Transaction not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    let processor = TransactionProcessor::new();
    processor
        .confirm(&mut transaction)
        .map_err(|e| CommandError {
            message: e.to_string(),
            code: "PROCESSING_ERROR".to_string(),
        })?;

    tx_repo.update(&transaction)?;
    Ok(TransactionResponse::from(transaction))
}

/// Cancels a transaction
#[tauri::command]
pub fn cancel_transaction(
    state: State<'_, AppState>,
    id: TransactionId,
) -> Result<TransactionResponse, CommandError> {
    let mut db = state.db.lock()?;
    let mut tx_repo = TransactionRepository::new(&mut db);

    let mut transaction = tx_repo.find_by_id(id)?.ok_or(CommandError {
        message: "Transaction not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    let processor = TransactionProcessor::new();
    processor
        .cancel(&mut transaction)
        .map_err(|e| CommandError {
            message: e.to_string(),
            code: "PROCESSING_ERROR".to_string(),
        })?;

    tx_repo.update(&transaction)?;
    Ok(TransactionResponse::from(transaction))
}

/// Gets global liquidity state
#[tauri::command]
pub fn get_global_liquidity(state: State<'_, AppState>) -> Result<LiquidityResponse, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transactions = tx_repo.find_all()?;
    let liquidity = LiquidityCalculator::calculate_global(&transactions);

    Ok(LiquidityResponse::from(liquidity))
}

/// Gets liquidity state for a member
#[tauri::command]
pub fn get_member_liquidity(
    state: State<'_, AppState>,
    member_id: MemberId,
) -> Result<LiquidityResponse, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transactions = tx_repo.find_all()?;
    let liquidity = LiquidityCalculator::calculate_for_member(&transactions, member_id);

    Ok(LiquidityResponse::from(liquidity))
}

/// Checks if a transaction would make a member insolvent
#[tauri::command]
pub fn check_insolvency(
    state: State<'_, AppState>,
    member_id: MemberId,
    amount_cents: i64,
) -> Result<bool, CommandError> {
    let mut db = state.db.lock()?;
    let tx_repo = TransactionRepository::new(&mut db);

    let transactions = tx_repo.find_all()?;

    // Create a mock expense transaction to check
    let mock_tx = Transaction::expense(
        "Check",
        amount_cents,
        member_id,
        chrono::Local::now().naive_local().date(),
        None,
    );
    let would_be_insolvent =
        LiquidityCalculator::would_be_insolvent(&transactions, member_id, &mock_tx);

    Ok(would_be_insolvent)
}
