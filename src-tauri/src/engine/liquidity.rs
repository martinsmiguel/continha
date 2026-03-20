use crate::models::{MemberId, Transaction, TransactionStatus, TransactionType};

/// Represents the liquidity state for a member or group
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LiquidityState {
    /// Total confirmed income (in cents)
    pub total_income: i64,
    /// Total confirmed expenses (in cents)
    pub total_expenses: i64,
    /// Pending credits (future income)
    pub pending_credits: i64,
    /// Pending debits (future expenses)
    pub pending_debits: i64,
}

impl LiquidityState {
    /// Creates a new empty liquidity state
    pub fn new() -> Self {
        Self {
            total_income: 0,
            total_expenses: 0,
            pending_credits: 0,
            pending_debits: 0,
        }
    }

    /// Available balance: confirmed income - confirmed expenses
    pub fn available_balance(&self) -> i64 {
        self.total_income - self.total_expenses
    }

    /// Future commitments: pending credits + pending debits
    pub fn future_commitments(&self) -> i64 {
        self.pending_credits + self.pending_debits
    }

    /// Real liquidity: available balance - future commitments
    pub fn real_liquidity(&self) -> i64 {
        self.available_balance() - self.future_commitments()
    }

    /// Returns true if there's positive real liquidity
    pub fn is_solvent(&self) -> bool {
        self.real_liquidity() >= 0
    }

    /// Returns true if available balance is positive
    pub fn has_positive_balance(&self) -> bool {
        self.available_balance() > 0
    }

    /// Formats cents as decimal string (e.g., 15000 -> "150.00")
    pub fn format_cents(amount: i64) -> String {
        let reais = amount / 100;
        let centavos = amount.abs() % 100;
        format!("{}.{:02}", reais, centavos)
    }

    /// Returns formatted available balance
    pub fn formatted_available_balance(&self) -> String {
        Self::format_cents(self.available_balance())
    }

    /// Returns formatted real liquidity
    pub fn formatted_real_liquidity(&self) -> String {
        Self::format_cents(self.real_liquidity())
    }
}

impl Default for LiquidityState {
    fn default() -> Self {
        Self::new()
    }
}

/// Calculates liquidity metrics from transactions
pub struct LiquidityCalculator;

impl LiquidityCalculator {
    /// Creates a new calculator instance
    pub fn new() -> Self {
        Self
    }

    /// Calculates liquidity state for all transactions
    pub fn calculate_global(transactions: &[Transaction]) -> LiquidityState {
        let mut state = LiquidityState::new();

        for tx in transactions {
            match tx.transaction_type {
                TransactionType::Income => {
                    if tx.status == TransactionStatus::Confirmed {
                        state.total_income += tx.amount_cents;
                    } else if tx.status == TransactionStatus::Pending {
                        state.pending_credits += tx.amount_cents;
                    }
                }
                TransactionType::Expense => {
                    if tx.status == TransactionStatus::Confirmed {
                        state.total_expenses += tx.amount_cents;
                    } else if tx.status == TransactionStatus::Pending {
                        state.pending_debits += tx.amount_cents;
                    }
                }
                TransactionType::Transfer => {
                    // Transfers don't affect global liquidity (money moves between members)
                    // They affect individual member balances instead
                }
            }
        }

        state
    }

    /// Calculates liquidity state for a specific member
    pub fn calculate_for_member(
        transactions: &[Transaction],
        member_id: MemberId,
    ) -> LiquidityState {
        let mut state = LiquidityState::new();

        for tx in transactions {
            let impact = tx.impact_on_member(member_id);

            if impact == 0 {
                continue;
            }

            match tx.transaction_type {
                TransactionType::Income => {
                    if tx.status == TransactionStatus::Confirmed && tx.payer_id == Some(member_id) {
                        state.total_income += tx.amount_cents;
                    } else if tx.status == TransactionStatus::Pending {
                        state.pending_credits += tx.amount_cents;
                    }
                }
                TransactionType::Expense => {
                    if tx.status == TransactionStatus::Confirmed && tx.payer_id == Some(member_id) {
                        state.total_expenses += tx.amount_cents;
                    } else if tx.status == TransactionStatus::Pending {
                        state.pending_debits += tx.amount_cents;
                    }
                }
                TransactionType::Transfer => {
                    // For transfers, use the impact calculation
                    if tx.status == TransactionStatus::Confirmed {
                        if impact > 0 {
                            state.total_income += impact;
                        } else {
                            state.total_expenses += -impact;
                        }
                    } else if tx.status == TransactionStatus::Pending {
                        if impact > 0 {
                            state.pending_credits += impact;
                        } else {
                            state.pending_debits += -impact;
                        }
                    }
                }
            }
        }

        state
    }

    /// Calculates total liquidity across all members
    /// (should match calculate_global if all transfers are internal)
    pub fn calculate_all_members(
        transactions: &[Transaction],
        member_ids: &[MemberId],
    ) -> Vec<(MemberId, LiquidityState)> {
        member_ids
            .iter()
            .map(|&id| (id, Self::calculate_for_member(transactions, id)))
            .collect()
    }

    /// Checks if adding a new transaction would make the member insolvent
    pub fn would_be_insolvent(
        transactions: &[Transaction],
        member_id: MemberId,
        new_transaction: &Transaction,
    ) -> bool {
        let current_state = Self::calculate_for_member(transactions, member_id);

        // Simulate the new transaction
        let impact = new_transaction.impact_on_member(member_id);
        let simulated_liquidity = current_state.real_liquidity() + impact;

        simulated_liquidity < 0
    }

    /// Gets a summary of liquidity for all members
    pub fn get_summary(transactions: &[Transaction], member_ids: &[MemberId]) -> LiquiditySummary {
        let global = Self::calculate_global(transactions);
        let member_states = Self::calculate_all_members(transactions, member_ids);

        LiquiditySummary {
            global,
            member_states,
        }
    }
}

/// Summary of liquidity across the system
#[derive(Debug, Clone)]
pub struct LiquiditySummary {
    pub global: LiquidityState,
    pub member_states: Vec<(MemberId, LiquidityState)>,
}

impl Default for LiquidityCalculator {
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
    fn test_empty_liquidity() {
        let state = LiquidityState::new();
        assert_eq!(state.available_balance(), 0);
        assert_eq!(state.real_liquidity(), 0);
        assert!(state.is_solvent());
    }

    #[test]
    fn test_global_calculation() {
        let transactions = vec![
            Transaction::income("Salário", 50000, 1, today(), "system"),
            Transaction::expense("Mercado", 15000, 1, today(), "system"),
            Transaction::expense("Aluguel", 20000, 1, today(), "system"),
        ];

        let state = LiquidityCalculator::calculate_global(&transactions);
        assert_eq!(state.total_income, 50000);
        assert_eq!(state.total_expenses, 35000);
        assert_eq!(state.available_balance(), 15000);
    }

    #[test]
    fn test_pending_transactions() {
        let mut tx1 = Transaction::expense("Futuro", 5000, 1, today(), "system");
        tx1.status = TransactionStatus::Pending;

        let transactions = vec![
            Transaction::income("Salário", 50000, 1, today(), "system"),
            Transaction::expense("Atual", 20000, 1, today(), "system"),
            tx1,
        ];

        let state = LiquidityCalculator::calculate_global(&transactions);
        assert_eq!(state.available_balance(), 30000);
        assert_eq!(state.pending_debits, 5000);
        assert_eq!(state.real_liquidity(), 25000);
    }

    #[test]
    fn test_member_calculation() {
        let transactions = vec![
            Transaction::income("Salário João", 50000, 1, today(), "system"),
            Transaction::expense("Mercado João", 15000, 1, today(), "system"),
            Transaction::income("Salário Maria", 60000, 2, today(), "system"),
            Transaction::expense("Mercado Maria", 20000, 2, today(), "system"),
            Transaction::transfer("João para Maria", 10000, 1, 2, today(), "system"),
        ];

        // João: 50000 - 15000 - 10000 (transfer out) = 25000
        let joao_state = LiquidityCalculator::calculate_for_member(&transactions, 1);
        assert_eq!(joao_state.available_balance(), 25000);

        // Maria: 60000 - 20000 + 10000 (transfer in) = 50000
        let maria_state = LiquidityCalculator::calculate_for_member(&transactions, 2);
        assert_eq!(maria_state.available_balance(), 50000);
    }

    #[test]
    fn test_would_be_insolvent() {
        let transactions = vec![Transaction::income("Salário", 10000, 1, today(), "system")];

        let calc = LiquidityCalculator::new();

        // Expense of 15000 would make member insolvent
        let big_expense = Transaction::expense("Carro", 15000, 1, today(), "system");
        assert!(LiquidityCalculator::would_be_insolvent(
            &transactions,
            1,
            &big_expense
        ));

        // Expense of 5000 would be fine
        let small_expense = Transaction::expense("Mercado", 5000, 1, today(), "system");
        assert!(!LiquidityCalculator::would_be_insolvent(
            &transactions,
            1,
            &small_expense
        ));
    }

    #[test]
    fn test_format_cents() {
        assert_eq!(LiquidityState::format_cents(15000), "150.00");
        assert_eq!(LiquidityState::format_cents(-15000), "-150.00");
        assert_eq!(LiquidityState::format_cents(150), "1.50");
        assert_eq!(LiquidityState::format_cents(0), "0.00");
    }

    #[test]
    fn test_solvent_check() {
        let mut state = LiquidityState::new();
        state.total_income = 10000;
        state.total_expenses = 5000;
        state.pending_debits = 3000;
        // Available: 5000, Future commitments: 3000, Real liquidity: 2000
        assert!(state.is_solvent());

        state.pending_debits = 6000;
        // Available: 5000, Future commitments: 6000, Real liquidity: -1000
        assert!(!state.is_solvent());
    }

    #[test]
    fn test_transfer_no_global_impact() {
        let transactions = vec![
            Transaction::income("Salário", 50000, 1, today(), "system"),
            Transaction::expense("Mercado", 15000, 1, today(), "system"),
            Transaction::transfer("Para Maria", 10000, 1, 2, today(), "system"),
        ];

        // Global liquidity should not count transfers (internal movement)
        let global = LiquidityCalculator::calculate_global(&transactions);
        assert_eq!(global.total_income, 50000);
        assert_eq!(global.total_expenses, 15000);
    }
}
