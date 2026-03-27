use chrono::NaiveDate;

use crate::commands::member_cmds::CommandError;
use crate::models::{
    ContributionId, Goal, GoalCategory, GoalContribution, GoalId, GoalProgress, GoalStatus,
    MemberId, TransactionId,
};
use crate::repositories::{GoalContributionRepository, GoalRepository};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

/// Request to create a new goal
#[derive(Debug, Clone, Deserialize)]
pub struct CreateGoalRequest {
    pub name: String,
    pub description: Option<String>,
    pub target_amount_cents: i64,
    pub currency: Option<String>,
    pub deadline_date: Option<String>, // ISO 8601 date
    pub category: String,              // "emergency", "vacation", "purchase", "education", "other"
    pub priority: Option<i32>,         // 1-5
    pub owner_id: Option<MemberId>,
    pub created_by: String,
}

/// Request to update a goal
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateGoalRequest {
    pub id: GoalId,
    pub name: Option<String>,
    pub description: Option<String>,
    pub target_amount_cents: Option<i64>,
    pub deadline_date: Option<String>,
    pub category: Option<String>,
    pub priority: Option<i32>,
    pub owner_id: Option<MemberId>,
    pub status: Option<String>, // "active", "paused", "completed", "cancelled"
    pub display_order: Option<i32>,
}

/// Request to create a contribution
#[derive(Debug, Clone, Deserialize)]
pub struct CreateContributionRequest {
    pub goal_id: GoalId,
    pub member_id: MemberId,
    pub amount_cents: i64,
    pub transaction_id: Option<TransactionId>,
    pub contribution_date: String, // ISO 8601 date
    pub notes: Option<String>,
}

/// Response containing goal data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GoalResponse {
    pub id: GoalId,
    pub name: String,
    pub description: Option<String>,
    pub target_amount_cents: i64,
    pub current_amount_cents: i64,
    pub currency: String,
    pub deadline_date: Option<String>,
    pub category: String,
    pub priority: i32,
    pub status: String,
    pub owner_id: Option<MemberId>,
    pub created_at: String,
    pub updated_at: String,
    pub created_by: String,
    pub display_order: i32,
}

impl From<Goal> for GoalResponse {
    fn from(goal: Goal) -> Self {
        Self {
            id: goal.id,
            name: goal.name,
            description: goal.description,
            target_amount_cents: goal.target_amount_cents,
            current_amount_cents: goal.current_amount_cents,
            currency: goal.currency,
            deadline_date: goal.deadline_date.map(|d| d.to_string()),
            category: match goal.category {
                GoalCategory::Emergency => "emergency".to_string(),
                GoalCategory::Vacation => "vacation".to_string(),
                GoalCategory::Purchase => "purchase".to_string(),
                GoalCategory::Education => "education".to_string(),
                GoalCategory::Other => "other".to_string(),
            },
            priority: goal.priority,
            status: match goal.status {
                GoalStatus::Active => "active".to_string(),
                GoalStatus::Paused => "paused".to_string(),
                GoalStatus::Completed => "completed".to_string(),
                GoalStatus::Cancelled => "cancelled".to_string(),
            },
            owner_id: goal.owner_id,
            created_at: goal.created_at.to_rfc3339(),
            updated_at: goal.updated_at.to_rfc3339(),
            created_by: goal.created_by,
            display_order: goal.display_order,
        }
    }
}

/// Response containing contribution data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContributionResponse {
    pub id: ContributionId,
    pub goal_id: GoalId,
    pub member_id: MemberId,
    pub amount_cents: i64,
    pub transaction_id: Option<TransactionId>,
    pub contribution_date: String,
    pub notes: Option<String>,
    pub created_at: String,
}

impl From<GoalContribution> for ContributionResponse {
    fn from(contribution: GoalContribution) -> Self {
        Self {
            id: contribution.id,
            goal_id: contribution.goal_id,
            member_id: contribution.member_id,
            amount_cents: contribution.amount_cents,
            transaction_id: contribution.transaction_id,
            contribution_date: contribution.contribution_date.to_string(),
            notes: contribution.notes,
            created_at: contribution.created_at.to_rfc3339(),
        }
    }
}

/// Response containing goal progress
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GoalProgressResponse {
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

impl From<GoalProgress> for GoalProgressResponse {
    fn from(progress: GoalProgress) -> Self {
        Self {
            goal_id: progress.goal_id,
            percentage: progress.percentage,
            current_cents: progress.current_cents,
            target_cents: progress.target_cents,
            remaining_cents: progress.remaining_cents,
            is_completed: progress.is_completed,
            is_overdue: progress.is_overdue,
            days_remaining: progress.days_remaining,
            monthly_needed_cents: progress.monthly_needed_cents,
        }
    }
}

/// Creates a new goal
#[tauri::command]
pub fn create_goal(
    state: State<'_, AppState>,
    request: CreateGoalRequest,
) -> Result<GoalResponse, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let mut repo = GoalRepository::new(&mut db);

    // Parse category
    let category = match request.category.as_str() {
        "emergency" => GoalCategory::Emergency,
        "vacation" => GoalCategory::Vacation,
        "purchase" => GoalCategory::Purchase,
        "education" => GoalCategory::Education,
        _ => GoalCategory::Other,
    };

    // Create goal
    let mut goal = Goal::new(
        request.name,
        request.target_amount_cents,
        category,
        request.created_by,
    )
    .with_owner(request.owner_id.unwrap_or(1))
    .with_priority(request.priority.unwrap_or(3));

    if let Some(desc) = request.description {
        goal = goal.with_description(desc);
    }

    if let Some(deadline) = request.deadline_date {
        if let Ok(date) = NaiveDate::parse_from_str(&deadline, "%Y-%m-%d") {
            goal = goal.with_deadline(date);
        }
    }

    let id = repo.create(&goal)?;
    let created = repo.find_by_id(id)?.ok_or(CommandError {
        message: "Goal not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    Ok(created.into())
}

/// Gets a goal by ID
#[tauri::command]
pub fn get_goal(
    state: State<'_, AppState>,
    id: GoalId,
) -> Result<Option<GoalResponse>, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let repo = GoalRepository::new(&mut db);
    let goal = repo.find_by_id(id)?;

    Ok(goal.map(|g| g.into()))
}

/// Lists all goals
#[tauri::command]
pub fn list_goals(state: State<'_, AppState>) -> Result<Vec<GoalResponse>, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let repo = GoalRepository::new(&mut db);
    let goals = repo.find_all()?;

    Ok(goals.into_iter().map(|g| g.into()).collect())
}

/// Lists goals by status
#[tauri::command]
pub fn list_goals_by_status(
    state: State<'_, AppState>,
    status: String,
) -> Result<Vec<GoalResponse>, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let repo = GoalRepository::new(&mut db);

    let goal_status = match status.as_str() {
        "active" => GoalStatus::Active,
        "paused" => GoalStatus::Paused,
        "completed" => GoalStatus::Completed,
        "cancelled" => GoalStatus::Cancelled,
        _ => GoalStatus::Active,
    };

    let goals = repo.find_by_status(goal_status)?;

    Ok(goals.into_iter().map(|g| g.into()).collect())
}

/// Updates a goal
#[tauri::command]
pub fn update_goal(
    state: State<'_, AppState>,
    request: UpdateGoalRequest,
) -> Result<GoalResponse, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let mut repo = GoalRepository::new(&mut db);

    let mut goal = repo.find_by_id(request.id)?.ok_or(CommandError {
        message: "Goal not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    // Apply updates
    if let Some(name) = request.name {
        goal.name = name;
    }
    if let Some(desc) = request.description {
        goal.description = Some(desc);
    }
    if let Some(target) = request.target_amount_cents {
        goal.target_amount_cents = target;
    }
    if let Some(deadline) = request.deadline_date {
        if let Ok(date) = NaiveDate::parse_from_str(&deadline, "%Y-%m-%d") {
            goal.deadline_date = Some(date);
        }
    }
    if let Some(cat) = request.category {
        goal.category = match cat.as_str() {
            "emergency" => GoalCategory::Emergency,
            "vacation" => GoalCategory::Vacation,
            "purchase" => GoalCategory::Purchase,
            "education" => GoalCategory::Education,
            _ => GoalCategory::Other,
        };
    }
    if let Some(priority) = request.priority {
        goal.priority = priority.clamp(1, 5);
    }
    if let Some(owner) = request.owner_id {
        goal.owner_id = Some(owner);
    }
    if let Some(status) = request.status {
        goal.status = match status.as_str() {
            "active" => GoalStatus::Active,
            "paused" => GoalStatus::Paused,
            "completed" => GoalStatus::Completed,
            "cancelled" => GoalStatus::Cancelled,
            _ => goal.status,
        };
    }
    if let Some(order) = request.display_order {
        goal.display_order = order;
    }

    repo.update(&goal)?;

    let updated = repo.find_by_id(request.id)?.ok_or(CommandError {
        message: "Goal not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    Ok(updated.into())
}

/// Deletes a goal
#[tauri::command]
pub fn delete_goal(state: State<'_, AppState>, id: GoalId) -> Result<(), CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let mut repo = GoalRepository::new(&mut db);
    repo.delete(id)?;

    Ok(())
}

/// Cancels a goal (soft delete)
#[tauri::command]
pub fn cancel_goal(state: State<'_, AppState>, id: GoalId) -> Result<GoalResponse, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let mut repo = GoalRepository::new(&mut db);
    repo.cancel(id)?;

    let updated = repo.find_by_id(id)?.ok_or(CommandError {
        message: "Goal not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    Ok(updated.into())
}

/// Creates a contribution to a goal
#[tauri::command]
pub fn create_contribution(
    state: State<'_, AppState>,
    request: CreateContributionRequest,
) -> Result<ContributionResponse, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    // Verify goal exists and is active
    let goal = {
        let goal_repo = GoalRepository::new(&mut db);
        goal_repo.find_by_id(request.goal_id)?.ok_or(CommandError {
            message: "Goal not found".to_string(),
            code: "NOT_FOUND".to_string(),
        })?
    };

    if !goal.status.can_contribute() {
        return Err(CommandError {
            message: "Cannot contribute to this goal".to_string(),
            code: "VALIDATION_ERROR".to_string(),
        });
    }

    // Create contribution
    let contribution_date = NaiveDate::parse_from_str(&request.contribution_date, "%Y-%m-%d")
        .map_err(|_| CommandError {
            message: "Invalid date format".to_string(),
            code: "VALIDATION_ERROR".to_string(),
        })?;

    let mut contribution =
        GoalContribution::new(request.goal_id, request.member_id, request.amount_cents)
            .with_date(contribution_date);

    if let Some(notes) = request.notes {
        contribution = contribution.with_notes(notes);
    }

    if let Some(tx_id) = request.transaction_id {
        contribution = contribution.with_transaction(tx_id);
    }

    let id = {
        let mut contrib_repo = GoalContributionRepository::new(&mut db);
        contrib_repo.create(&contribution)?
    };

    // Update goal current amount
    {
        let mut goal_repo = GoalRepository::new(&mut db);
        let new_total = goal.current_amount_cents + request.amount_cents;
        goal_repo.update_current_amount(request.goal_id, new_total)?;
    }

    let created = {
        let contrib_repo = GoalContributionRepository::new(&mut db);
        contrib_repo
            .find_by_goal(request.goal_id)?
            .into_iter()
            .find(|c| c.id == id)
            .ok_or(CommandError {
                message: "Contribution not found".to_string(),
                code: "NOT_FOUND".to_string(),
            })?
    };

    Ok(created.into())
}

/// Lists contributions for a goal
#[tauri::command]
pub fn list_contributions(
    state: State<'_, AppState>,
    goal_id: GoalId,
) -> Result<Vec<ContributionResponse>, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let repo = GoalContributionRepository::new(&mut db);
    let contributions = repo.find_by_goal(goal_id)?;

    Ok(contributions.into_iter().map(|c| c.into()).collect())
}

/// Gets progress for a goal
#[tauri::command]
pub fn get_goal_progress(
    state: State<'_, AppState>,
    goal_id: GoalId,
) -> Result<GoalProgressResponse, CommandError> {
    let mut db = state.db.lock().map_err(|_| CommandError {
        message: "Database lock error".to_string(),
        code: "LOCK_ERROR".to_string(),
    })?;

    let repo = GoalRepository::new(&mut db);
    let goal = repo.find_by_id(goal_id)?.ok_or(CommandError {
        message: "Goal not found".to_string(),
        code: "NOT_FOUND".to_string(),
    })?;

    let progress = GoalProgress::from_goal(&goal);

    Ok(progress.into())
}
