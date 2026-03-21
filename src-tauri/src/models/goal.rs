use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};

use super::{MemberId, TransactionId};

/// Unique identifier for a goal
pub type GoalId = i64;

/// Unique identifier for a goal contribution
pub type ContributionId = i64;

/// Category of financial goal
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalCategory {
    /// Emergency fund
    Emergency,
    /// Vacation or travel
    Vacation,
    /// Purchase (equipment, furniture, etc.)
    Purchase,
    /// Education or courses
    Education,
    /// Other goals
    Other,
}

impl GoalCategory {
    /// Returns a display name for the category
    pub fn display_name(&self) -> &'static str {
        match self {
            GoalCategory::Emergency => "Emergency Fund",
            GoalCategory::Vacation => "Vacation",
            GoalCategory::Purchase => "Purchase",
            GoalCategory::Education => "Education",
            GoalCategory::Other => "Other",
        }
    }
}

/// Status of a goal
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalStatus {
    /// Goal is active and accepting contributions
    Active,
    /// Goal is paused (not in calculations)
    Paused,
    /// Goal target has been reached
    Completed,
    /// Goal was cancelled
    Cancelled,
}

impl GoalStatus {
    /// Returns true if the goal is active
    pub fn is_active(&self) -> bool {
        matches!(self, GoalStatus::Active)
    }

    /// Returns true if the goal can accept contributions
    pub fn can_contribute(&self) -> bool {
        matches!(self, GoalStatus::Active | GoalStatus::Paused)
    }
}

/// Represents a financial goal (sinking fund)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Goal {
    pub id: GoalId,
    pub name: String,
    pub description: Option<String>,
    /// Target amount in cents (e.g., R$ 10.000 = 1000000)
    pub target_amount_cents: i64,
    /// Current saved amount in cents
    pub current_amount_cents: i64,
    pub currency: String,
    /// Optional deadline date
    pub deadline_date: Option<NaiveDate>,
    pub category: GoalCategory,
    /// Priority from 1 (highest) to 5 (lowest)
    pub priority: i32,
    pub status: GoalStatus,
    /// Member responsible for this goal
    pub owner_id: Option<MemberId>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub created_by: String,
    /// Display order for sorting
    pub display_order: i32,
}

impl Goal {
    /// Creates a new goal
    pub fn new(
        name: impl Into<String>,
        target_amount_cents: i64,
        category: GoalCategory,
        created_by: impl Into<String>,
    ) -> Self {
        let now = Utc::now();
        Self {
            id: 0,
            name: name.into(),
            description: None,
            target_amount_cents,
            current_amount_cents: 0,
            currency: "BRL".to_string(),
            deadline_date: None,
            category,
            priority: 3,
            status: GoalStatus::Active,
            owner_id: None,
            created_at: now,
            updated_at: now,
            created_by: created_by.into(),
            display_order: 0,
        }
    }

    /// Sets the description
    pub fn with_description(mut self, description: impl Into<String>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Sets the deadline
    pub fn with_deadline(mut self, deadline: NaiveDate) -> Self {
        self.deadline_date = Some(deadline);
        self
    }

    /// Sets the priority (1-5)
    pub fn with_priority(mut self, priority: i32) -> Self {
        self.priority = priority.clamp(1, 5);
        self
    }

    /// Sets the owner
    pub fn with_owner(mut self, owner_id: MemberId) -> Self {
        self.owner_id = Some(owner_id);
        self
    }

    /// Calculates the progress percentage (0.0 to 100.0)
    pub fn progress_percentage(&self) -> f64 {
        if self.target_amount_cents <= 0 {
            return 0.0;
        }
        let percentage =
            (self.current_amount_cents as f64 / self.target_amount_cents as f64) * 100.0;
        percentage.min(100.0)
    }

    /// Returns the remaining amount to reach the target
    pub fn remaining_cents(&self) -> i64 {
        (self.target_amount_cents - self.current_amount_cents).max(0)
    }

    /// Returns true if the goal has been reached
    pub fn is_completed(&self) -> bool {
        self.current_amount_cents >= self.target_amount_cents
    }

    /// Checks if the goal is overdue
    pub fn is_overdue(&self) -> bool {
        if let Some(deadline) = self.deadline_date {
            let today = Utc::now().naive_utc().date();
            return today > deadline && !self.is_completed();
        }
        false
    }

    /// Returns days remaining until deadline (None if no deadline)
    pub fn days_remaining(&self) -> Option<i64> {
        self.deadline_date.map(|deadline| {
            let today = Utc::now().naive_utc().date();
            let duration = deadline.signed_duration_since(today);
            duration.num_days()
        })
    }

    /// Calculates required monthly contribution to meet deadline
    pub fn monthly_needed_cents(&self) -> Option<i64> {
        if self.is_completed() {
            return Some(0);
        }

        let days = self.days_remaining()?;
        if days <= 0 {
            return None;
        }

        let months = (days as f64 / 30.0).ceil() as i64;
        let remaining = self.remaining_cents();

        if months <= 0 {
            return None;
        }

        Some((remaining + months - 1) / months) // Ceiling division
    }

    /// Adds a contribution to the goal
    pub fn add_contribution(&mut self, amount_cents: i64) {
        self.current_amount_cents += amount_cents;
        self.updated_at = Utc::now();

        // Auto-complete if target reached
        if self.is_completed() && self.status == GoalStatus::Active {
            self.status = GoalStatus::Completed;
        }
    }

    /// Converts cents to decimal amount
    pub fn target_decimal(&self) -> f64 {
        self.target_amount_cents as f64 / 100.0
    }

    /// Converts cents to decimal amount
    pub fn current_decimal(&self) -> f64 {
        self.current_amount_cents as f64 / 100.0
    }

    /// Returns true if the goal is valid
    pub fn is_valid(&self) -> bool {
        self.target_amount_cents > 0 && !self.name.is_empty() && (1..=5).contains(&self.priority)
    }
}

/// Represents a contribution to a goal
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GoalContribution {
    pub id: ContributionId,
    pub goal_id: GoalId,
    pub member_id: MemberId,
    /// Amount in cents (positive for contribution, negative for withdrawal)
    pub amount_cents: i64,
    /// Optional linked transaction
    pub transaction_id: Option<TransactionId>,
    pub contribution_date: NaiveDate,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}

impl GoalContribution {
    /// Creates a new contribution
    pub fn new(goal_id: GoalId, member_id: MemberId, amount_cents: i64) -> Self {
        Self {
            id: 0,
            goal_id,
            member_id,
            amount_cents,
            transaction_id: None,
            contribution_date: Utc::now().naive_utc().date(),
            notes: None,
            created_at: Utc::now(),
        }
    }

    /// Links this contribution to a transaction
    pub fn with_transaction(mut self, transaction_id: TransactionId) -> Self {
        self.transaction_id = Some(transaction_id);
        self
    }

    /// Sets contribution date
    pub fn with_date(mut self, date: NaiveDate) -> Self {
        self.contribution_date = date;
        self
    }

    /// Sets notes
    pub fn with_notes(mut self, notes: impl Into<String>) -> Self {
        self.notes = Some(notes.into());
        self
    }

    /// Returns true if this is a positive contribution
    pub fn is_contribution(&self) -> bool {
        self.amount_cents > 0
    }

    /// Returns true if this is a withdrawal
    pub fn is_withdrawal(&self) -> bool {
        self.amount_cents < 0
    }

    /// Converts cents to decimal
    pub fn amount_decimal(&self) -> f64 {
        self.amount_cents as f64 / 100.0
    }
}

/// Summary of goal progress for display
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GoalProgress {
    pub goal_id: GoalId,
    pub percentage: f64,
    pub current_cents: i64,
    pub target_cents: i64,
    pub remaining_cents: i64,
    pub is_completed: bool,
    pub is_overdue: bool,
    pub days_remaining: Option<i64>,
    pub monthly_needed_cents: Option<i64>,
}

impl GoalProgress {
    /// Calculates progress from a goal
    pub fn from_goal(goal: &Goal) -> Self {
        Self {
            goal_id: goal.id,
            percentage: goal.progress_percentage(),
            current_cents: goal.current_amount_cents,
            target_cents: goal.target_amount_cents,
            remaining_cents: goal.remaining_cents(),
            is_completed: goal.is_completed(),
            is_overdue: goal.is_overdue(),
            days_remaining: goal.days_remaining(),
            monthly_needed_cents: goal.monthly_needed_cents(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_goal_creation() {
        let goal = Goal::new("Emergency Fund", 100000, GoalCategory::Emergency, "user");
        assert_eq!(goal.name, "Emergency Fund");
        assert_eq!(goal.target_amount_cents, 100000);
        assert_eq!(goal.current_amount_cents, 0);
        assert_eq!(goal.status, GoalStatus::Active);
    }

    #[test]
    fn test_progress_calculation() {
        let mut goal = Goal::new("Test", 10000, GoalCategory::Other, "user");
        goal.current_amount_cents = 2500;
        assert_eq!(goal.progress_percentage(), 25.0);
        assert_eq!(goal.remaining_cents(), 7500);
    }

    #[test]
    fn test_add_contribution() {
        let mut goal = Goal::new("Test", 10000, GoalCategory::Other, "user");
        goal.add_contribution(5000);
        assert_eq!(goal.current_amount_cents, 5000);
        assert_eq!(goal.progress_percentage(), 50.0);
    }

    #[test]
    fn test_completion() {
        let mut goal = Goal::new("Test", 10000, GoalCategory::Other, "user");
        goal.add_contribution(10000);
        assert!(goal.is_completed());
        assert_eq!(goal.status, GoalStatus::Completed);
    }

    #[test]
    fn test_monthly_needed() {
        let goal = Goal::new("Test", 30000, GoalCategory::Other, "user")
            .with_deadline(Utc::now().naive_utc().date() + chrono::Duration::days(90));

        let monthly = goal.monthly_needed_cents();
        assert!(monthly.is_some());
        // Should need ~10k per month for 3 months to reach 30k
        assert_eq!(monthly.unwrap(), 10000);
    }
}
