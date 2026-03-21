use chrono::{DateTime, NaiveDate, Utc};
use rusqlite::params;

use crate::models::{
    ContributionId, Goal, GoalCategory, GoalContribution, GoalId, GoalStatus, MemberId,
};
use crate::repositories::database::DatabaseError;

/// Repository for goal CRUD operations
pub struct GoalRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> GoalRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    /// Creates a new goal in the database
    pub fn create(&mut self, goal: &Goal) -> Result<GoalId, DatabaseError> {
        let conn = self.db.connection()?;
        let now = Utc::now();

        conn.execute(
            "INSERT INTO goals (
                name, description, target_amount_cents, current_amount_cents, currency,
                deadline_date, category, priority, status, owner_id,
                created_at, updated_at, created_by, display_order
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
            params![
                goal.name,
                goal.description,
                goal.target_amount_cents,
                goal.current_amount_cents,
                goal.currency,
                goal.deadline_date.map(|d| d.to_string()),
                goal_category_to_string(&goal.category),
                goal.priority,
                goal_status_to_string(&goal.status),
                goal.owner_id,
                now.to_rfc3339(),
                now.to_rfc3339(),
                goal.created_by,
                goal.display_order,
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Finds a goal by ID
    pub fn find_by_id(&self, id: GoalId) -> Result<Option<Goal>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, name, description, target_amount_cents, current_amount_cents, currency,
             deadline_date, category, priority, status, owner_id,
             created_at, updated_at, created_by, display_order
             FROM goals WHERE id = ?1",
        )?;

        let goal = stmt.query_row([id], |row| Self::map_row_to_goal(row));

        match goal {
            Ok(g) => Ok(Some(g)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds all goals
    pub fn find_all(&self) -> Result<Vec<Goal>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, name, description, target_amount_cents, current_amount_cents, currency,
             deadline_date, category, priority, status, owner_id,
             created_at, updated_at, created_by, display_order
             FROM goals 
             WHERE status != 'cancelled'
             ORDER BY display_order ASC, priority ASC, created_at DESC",
        )?;

        let goals = stmt.query_map([], |row| Self::map_row_to_goal(row))?;

        goals.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds goals by status
    pub fn find_by_status(&self, status: GoalStatus) -> Result<Vec<Goal>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, name, description, target_amount_cents, current_amount_cents, currency,
             deadline_date, category, priority, status, owner_id,
             created_at, updated_at, created_by, display_order
             FROM goals 
             WHERE status = ?1
             ORDER BY display_order ASC, priority ASC, created_at DESC",
        )?;

        let goals = stmt.query_map([goal_status_to_string(&status)], |row| {
            Self::map_row_to_goal(row)
        })?;

        goals.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds goals by owner
    pub fn find_by_owner(&self, owner_id: MemberId) -> Result<Vec<Goal>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, name, description, target_amount_cents, current_amount_cents, currency,
             deadline_date, category, priority, status, owner_id,
             created_at, updated_at, created_by, display_order
             FROM goals 
             WHERE owner_id = ?1 AND status != 'cancelled'
             ORDER BY display_order ASC, priority ASC, created_at DESC",
        )?;

        let goals = stmt.query_map([owner_id], |row| Self::map_row_to_goal(row))?;

        goals.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds active goals (not completed or cancelled)
    pub fn find_active(&self) -> Result<Vec<Goal>, DatabaseError> {
        self.find_by_status(GoalStatus::Active)
    }

    /// Updates a goal
    pub fn update(&mut self, goal: &Goal) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        let now = Utc::now();

        conn.execute(
            "UPDATE goals SET
                name = ?1,
                description = ?2,
                target_amount_cents = ?3,
                current_amount_cents = ?4,
                currency = ?5,
                deadline_date = ?6,
                category = ?7,
                priority = ?8,
                status = ?9,
                owner_id = ?10,
                updated_at = ?11,
                display_order = ?12
             WHERE id = ?13",
            params![
                goal.name,
                goal.description,
                goal.target_amount_cents,
                goal.current_amount_cents,
                goal.currency,
                goal.deadline_date.map(|d| d.to_string()),
                goal_category_to_string(&goal.category),
                goal.priority,
                goal_status_to_string(&goal.status),
                goal.owner_id,
                now.to_rfc3339(),
                goal.display_order,
                goal.id,
            ],
        )?;

        Ok(())
    }

    /// Deletes a goal (hard delete - use with caution)
    pub fn delete(&mut self, id: GoalId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        // First delete all contributions
        conn.execute("DELETE FROM goal_contributions WHERE goal_id = ?1", [id])?;

        // Then delete the goal
        conn.execute("DELETE FROM goals WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Soft delete - marks goal as cancelled
    pub fn cancel(&mut self, id: GoalId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        let now = Utc::now();

        conn.execute(
            "UPDATE goals SET status = 'cancelled', updated_at = ?1 WHERE id = ?2",
            [now.to_rfc3339(), id.to_string()],
        )?;

        Ok(())
    }

    /// Updates current_amount_cents for a goal
    pub fn update_current_amount(
        &mut self,
        goal_id: GoalId,
        amount_cents: i64,
    ) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        let now = Utc::now();

        // Check if goal is completed
        let goal = self.find_by_id(goal_id)?;
        let status = goal.map(|g| {
            if amount_cents >= g.target_amount_cents {
                "completed".to_string()
            } else {
                goal_status_to_string(&g.status)
            }
        });

        if let Some(new_status) = status {
            conn.execute(
                "UPDATE goals SET current_amount_cents = ?1, status = ?2, updated_at = ?3 WHERE id = ?4",
                params![amount_cents, new_status, now.to_rfc3339(), goal_id],
            )?;
        } else {
            conn.execute(
                "UPDATE goals SET current_amount_cents = ?1, updated_at = ?2 WHERE id = ?3",
                params![amount_cents, now.to_rfc3339(), goal_id],
            )?;
        }

        Ok(())
    }

    /// Maps a database row to a Goal
    fn map_row_to_goal(row: &rusqlite::Row) -> Result<Goal, rusqlite::Error> {
        let deadline_str: Option<String> = row.get(6)?;
        let deadline_date =
            deadline_str.and_then(|s| NaiveDate::parse_from_str(&s, "%Y-%m-%d").ok());

        Ok(Goal {
            id: row.get(0)?,
            name: row.get(1)?,
            description: row.get(2)?,
            target_amount_cents: row.get(3)?,
            current_amount_cents: row.get(4)?,
            currency: row.get(5)?,
            deadline_date,
            category: parse_goal_category(&row.get::<_, String>(7)?),
            priority: row.get(8)?,
            status: parse_goal_status(&row.get::<_, String>(9)?),
            owner_id: row.get(10)?,
            created_at: DateTime::parse_from_rfc3339(&row.get::<_, String>(11)?)
                .map_err(|_| {
                    rusqlite::Error::InvalidColumnType(
                        11,
                        "created_at".to_string(),
                        rusqlite::types::Type::Text,
                    )
                })?
                .with_timezone(&Utc),
            updated_at: DateTime::parse_from_rfc3339(&row.get::<_, String>(12)?)
                .map_err(|_| {
                    rusqlite::Error::InvalidColumnType(
                        12,
                        "updated_at".to_string(),
                        rusqlite::types::Type::Text,
                    )
                })?
                .with_timezone(&Utc),
            created_by: row.get(13)?,
            display_order: row.get(14)?,
        })
    }
}

/// Repository for goal contribution operations
pub struct GoalContributionRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> GoalContributionRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    /// Creates a new contribution
    pub fn create(
        &mut self,
        contribution: &GoalContribution,
    ) -> Result<ContributionId, DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "INSERT INTO goal_contributions (
                goal_id, member_id, amount_cents, transaction_id,
                contribution_date, notes, created_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
            params![
                contribution.goal_id,
                contribution.member_id,
                contribution.amount_cents,
                contribution.transaction_id,
                contribution.contribution_date.to_string(),
                contribution.notes,
                contribution.created_at.to_rfc3339(),
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Finds all contributions for a goal
    pub fn find_by_goal(&self, goal_id: GoalId) -> Result<Vec<GoalContribution>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, goal_id, member_id, amount_cents, transaction_id,
             contribution_date, notes, created_at
             FROM goal_contributions
             WHERE goal_id = ?1
             ORDER BY contribution_date DESC, created_at DESC",
        )?;

        let contributions = stmt.query_map([goal_id], |row| Self::map_row_to_contribution(row))?;

        contributions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds contributions by member
    pub fn find_by_member(
        &self,
        member_id: MemberId,
    ) -> Result<Vec<GoalContribution>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, goal_id, member_id, amount_cents, transaction_id,
             contribution_date, notes, created_at
             FROM goal_contributions
             WHERE member_id = ?1
             ORDER BY contribution_date DESC, created_at DESC",
        )?;

        let contributions =
            stmt.query_map([member_id], |row| Self::map_row_to_contribution(row))?;

        contributions
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Calculates total contributions for a goal
    pub fn total_for_goal(&self, goal_id: GoalId) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let total: i64 = conn.query_row(
            "SELECT COALESCE(SUM(amount_cents), 0) FROM goal_contributions WHERE goal_id = ?1",
            [goal_id],
            |row| row.get(0),
        )?;

        Ok(total)
    }

    /// Deletes a contribution
    pub fn delete(&mut self, id: ContributionId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        conn.execute("DELETE FROM goal_contributions WHERE id = ?1", [id])?;
        Ok(())
    }

    /// Maps a database row to a GoalContribution
    fn map_row_to_contribution(row: &rusqlite::Row) -> Result<GoalContribution, rusqlite::Error> {
        let date_str: String = row.get(5)?;
        let contribution_date = NaiveDate::parse_from_str(&date_str, "%Y-%m-%d").map_err(|_| {
            rusqlite::Error::InvalidColumnType(
                5,
                "contribution_date".to_string(),
                rusqlite::types::Type::Text,
            )
        })?;

        Ok(GoalContribution {
            id: row.get(0)?,
            goal_id: row.get(1)?,
            member_id: row.get(2)?,
            amount_cents: row.get(3)?,
            transaction_id: row.get(4)?,
            contribution_date,
            notes: row.get(6)?,
            created_at: DateTime::parse_from_rfc3339(&row.get::<_, String>(7)?)
                .map_err(|_| {
                    rusqlite::Error::InvalidColumnType(
                        7,
                        "created_at".to_string(),
                        rusqlite::types::Type::Text,
                    )
                })?
                .with_timezone(&Utc),
        })
    }
}

// Helper functions for enum conversion
fn goal_category_to_string(category: &GoalCategory) -> String {
    match category {
        GoalCategory::Emergency => "emergency".to_string(),
        GoalCategory::Vacation => "vacation".to_string(),
        GoalCategory::Purchase => "purchase".to_string(),
        GoalCategory::Education => "education".to_string(),
        GoalCategory::Other => "other".to_string(),
    }
}

fn parse_goal_category(s: &str) -> GoalCategory {
    match s {
        "emergency" => GoalCategory::Emergency,
        "vacation" => GoalCategory::Vacation,
        "purchase" => GoalCategory::Purchase,
        "education" => GoalCategory::Education,
        _ => GoalCategory::Other,
    }
}

fn goal_status_to_string(status: &GoalStatus) -> String {
    match status {
        GoalStatus::Active => "active".to_string(),
        GoalStatus::Paused => "paused".to_string(),
        GoalStatus::Completed => "completed".to_string(),
        GoalStatus::Cancelled => "cancelled".to_string(),
    }
}

fn parse_goal_status(s: &str) -> GoalStatus {
    match s {
        "active" => GoalStatus::Active,
        "paused" => GoalStatus::Paused,
        "completed" => GoalStatus::Completed,
        _ => GoalStatus::Cancelled,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Member;
    use crate::repositories::{Database, MemberRepository};

    fn create_test_db() -> Database {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        db.run_migrations().unwrap();
        db
    }

    fn create_test_member(db: &mut Database) -> Member {
        let mut repo = MemberRepository::new(db);
        let member = Member::new("Test Member");
        let id = repo.create(&member).unwrap();
        repo.find_by_id(id).unwrap().unwrap()
    }

    #[test]
    fn test_create_goal() {
        let mut db = create_test_db();
        let member = create_test_member(&mut db);

        let mut repo = GoalRepository::new(&mut db);
        let goal = Goal::new("Emergency Fund", 100000, GoalCategory::Emergency, "user")
            .with_owner(member.id);

        let id = repo.create(&goal).unwrap();
        assert!(id > 0);

        let found = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(found.name, "Emergency Fund");
        assert_eq!(found.target_amount_cents, 100000);
    }

    #[test]
    fn test_find_all_goals() {
        let mut db = create_test_db();
        let member = create_test_member(&mut db);

        let mut repo = GoalRepository::new(&mut db);

        let goal1 =
            Goal::new("Goal 1", 10000, GoalCategory::Emergency, "user").with_owner(member.id);
        let goal2 =
            Goal::new("Goal 2", 20000, GoalCategory::Vacation, "user").with_owner(member.id);

        repo.create(&goal1).unwrap();
        repo.create(&goal2).unwrap();

        let goals = repo.find_all().unwrap();
        assert_eq!(goals.len(), 2);
    }

    #[test]
    fn test_update_goal_amount() {
        let mut db = create_test_db();
        let member = create_test_member(&mut db);

        let mut repo = GoalRepository::new(&mut db);
        let goal = Goal::new("Test", 10000, GoalCategory::Other, "user").with_owner(member.id);
        let id = repo.create(&goal).unwrap();

        repo.update_current_amount(id, 5000).unwrap();

        let updated = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(updated.current_amount_cents, 5000);
    }

    #[test]
    fn test_contribution() {
        let mut db = create_test_db();
        let member = create_test_member(&mut db);

        let mut goal_repo = GoalRepository::new(&mut db);
        let goal = Goal::new("Test", 10000, GoalCategory::Other, "user").with_owner(member.id);
        let goal_id = goal_repo.create(&goal).unwrap();

        let mut contrib_repo = GoalContributionRepository::new(&mut db);
        let contribution =
            GoalContribution::new(goal_id, member.id, 5000).with_notes("Monthly contribution");

        let contrib_id = contrib_repo.create(&contribution).unwrap();
        assert!(contrib_id > 0);

        let contributions = contrib_repo.find_by_goal(goal_id).unwrap();
        assert_eq!(contributions.len(), 1);
        assert_eq!(contributions[0].amount_cents, 5000);

        let total = contrib_repo.total_for_goal(goal_id).unwrap();
        assert_eq!(total, 5000);
    }
}
