use chrono::{DateTime, Utc};
use rusqlite::params;
use std::str::FromStr;

use crate::models::planner_member::{PlannerId, PlannerMember, PlannerMemberId, PlannerRole};
use crate::models::MemberId;
use crate::repositories::database::DatabaseError;

/// Repository for planner member CRUD operations
pub struct PlannerMemberRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> PlannerMemberRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    /// Creates a new planner member in the database
    pub fn create(&mut self, member: &PlannerMember) -> Result<PlannerMemberId, DatabaseError> {
        let conn = self.db.connection()?;

        let role_str = member.role.to_string();

        conn.execute(
            "INSERT INTO planner_members (
                planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)",
            params![
                member.planner_id,
                member.member_id,
                role_str,
                member.can_create_transactions as i64,
                member.can_edit_transactions as i64,
                member.can_delete_transactions as i64,
                member.can_view_financials as i64,
                member.can_invite_members as i64,
                member.is_active as i64,
                member.invited_by_member_id,
                member.invited_at.to_rfc3339(),
                member.accepted_at.as_ref().map(|d| d.to_rfc3339()),
                member.accepted_by_member_id,
                member.created_at.to_rfc3339(),
                member.updated_at.to_rfc3339(),
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Finds a planner member by ID
    pub fn find_by_id(&self, id: PlannerMemberId) -> Result<Option<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members WHERE id = ?1",
        )?;

        let member = stmt.query_row([id], |row| self.row_to_planner_member(row));

        match member {
            Ok(m) => Ok(Some(m)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds a planner member by planner and member IDs
    pub fn find_by_planner_and_member(
        &self,
        planner_id: PlannerId,
        member_id: MemberId,
    ) -> Result<Option<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members 
            WHERE planner_id = ?1 AND member_id = ?2",
        )?;

        let member = stmt.query_row([planner_id, member_id], |row| {
            self.row_to_planner_member(row)
        });

        match member {
            Ok(m) => Ok(Some(m)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds all members for a planner
    pub fn find_by_planner(
        &self,
        planner_id: PlannerId,
    ) -> Result<Vec<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members 
            WHERE planner_id = ?1 
            ORDER BY created_at",
        )?;

        let members = stmt.query_map([planner_id], |row| self.row_to_planner_member(row))?;

        members.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds all active members for a planner
    pub fn find_active_for_planner(
        &self,
        planner_id: PlannerId,
    ) -> Result<Vec<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members 
            WHERE planner_id = ?1 AND is_active = 1
            ORDER BY created_at",
        )?;

        let members = stmt.query_map([planner_id], |row| self.row_to_planner_member(row))?;

        members.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds all planners a member belongs to
    pub fn find_by_member(&self, member_id: MemberId) -> Result<Vec<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members 
            WHERE member_id = ?1 
            ORDER BY created_at",
        )?;

        let members = stmt.query_map([member_id], |row| self.row_to_planner_member(row))?;

        members.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Checks if a member has access to a planner
    pub fn has_access(
        &self,
        planner_id: PlannerId,
        member_id: MemberId,
    ) -> Result<bool, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM planner_members 
             WHERE planner_id = ?1 AND member_id = ?2 AND is_active = 1",
            [planner_id, member_id],
            |row| row.get(0),
        )?;

        Ok(count > 0)
    }

    /// Checks if a member is the owner of a planner
    pub fn is_owner(
        &self,
        planner_id: PlannerId,
        member_id: MemberId,
    ) -> Result<bool, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM planner_members 
             WHERE planner_id = ?1 AND member_id = ?2 AND role = 'owner' AND is_active = 1",
            [planner_id, member_id],
            |row| row.get(0),
        )?;

        Ok(count > 0)
    }

    /// Checks if a member has a specific permission
    pub fn has_permission(
        &self,
        planner_id: PlannerId,
        member_id: MemberId,
        permission: &str,
    ) -> Result<bool, DatabaseError> {
        let conn = self.db.connection()?;

        let column = match permission {
            "create_transactions" => "can_create_transactions",
            "edit_transactions" => "can_edit_transactions",
            "delete_transactions" => "can_delete_transactions",
            "view_financials" => "can_view_financials",
            "invite_members" => "can_invite_members",
            _ => return Ok(false),
        };

        let query = format!(
            "SELECT COUNT(*) FROM planner_members 
             WHERE planner_id = ?1 AND member_id = ?2 AND is_active = 1 AND {} = 1",
            column
        );

        let count: i64 = conn.query_row(&query, [planner_id, member_id], |row| row.get(0))?;

        Ok(count > 0)
    }

    /// Updates a planner member
    pub fn update(&mut self, member: &PlannerMember) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        let role_str = member.role.to_string();

        conn.execute(
            "UPDATE planner_members SET
                role = ?1,
                can_create_transactions = ?2,
                can_edit_transactions = ?3,
                can_delete_transactions = ?4,
                can_view_financials = ?5,
                can_invite_members = ?6,
                is_active = ?7,
                accepted_at = ?8,
                accepted_by_member_id = ?9,
                updated_at = ?10
            WHERE id = ?11",
            params![
                role_str,
                member.can_create_transactions as i64,
                member.can_edit_transactions as i64,
                member.can_delete_transactions as i64,
                member.can_view_financials as i64,
                member.can_invite_members as i64,
                member.is_active as i64,
                member.accepted_at.as_ref().map(|d| d.to_rfc3339()),
                member.accepted_by_member_id,
                Utc::now().to_rfc3339(),
                member.id,
            ],
        )?;

        Ok(())
    }

    /// Activates a membership (when invitation is accepted)
    pub fn activate(
        &mut self,
        id: PlannerMemberId,
        accepted_by: MemberId,
    ) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "UPDATE planner_members SET
                is_active = 1,
                accepted_at = ?1,
                accepted_by_member_id = ?2,
                updated_at = ?3
            WHERE id = ?4",
            params![
                Utc::now().to_rfc3339(),
                accepted_by,
                Utc::now().to_rfc3339(),
                id,
            ],
        )?;

        Ok(())
    }

    /// Deactivates a membership (soft delete)
    pub fn deactivate(&mut self, id: PlannerMemberId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "UPDATE planner_members SET is_active = 0, updated_at = ?1 WHERE id = ?2",
            params![Utc::now().to_rfc3339(), id],
        )?;

        Ok(())
    }

    /// Hard deletes a planner member
    pub fn delete(&mut self, id: PlannerMemberId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute("DELETE FROM planner_members WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Deletes all members for a planner
    pub fn delete_by_planner(&mut self, planner_id: PlannerId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "DELETE FROM planner_members WHERE planner_id = ?1",
            [planner_id],
        )?;

        Ok(())
    }

    /// Gets the owner of a planner
    pub fn get_owner(&self, planner_id: PlannerId) -> Result<Option<PlannerMember>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, member_id, role,
                can_create_transactions, can_edit_transactions, can_delete_transactions,
                can_view_financials, can_invite_members, is_active,
                invited_by_member_id, invited_at, accepted_at, accepted_by_member_id,
                created_at, updated_at
            FROM planner_members 
            WHERE planner_id = ?1 AND role = 'owner' AND is_active = 1
            LIMIT 1",
        )?;

        let member = stmt.query_row([planner_id], |row| self.row_to_planner_member(row));

        match member {
            Ok(m) => Ok(Some(m)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Counts active members in a planner
    pub fn count_active_members(&self, planner_id: PlannerId) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM planner_members WHERE planner_id = ?1 AND is_active = 1",
            [planner_id],
            |row| row.get(0),
        )?;

        Ok(count)
    }

    /// Helper function to convert a database row to PlannerMember
    fn row_to_planner_member(&self, row: &rusqlite::Row) -> Result<PlannerMember, rusqlite::Error> {
        let role_str: String = row.get(3)?;
        let role = PlannerRole::from_str(&role_str).map_err(|e| {
            rusqlite::Error::FromSqlConversionFailure(
                3,
                rusqlite::types::Type::Text,
                Box::new(std::io::Error::new(std::io::ErrorKind::InvalidData, e)),
            )
        })?;

        let invited_at_str: String = row.get(11)?;
        let invited_at = DateTime::parse_from_rfc3339(&invited_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    11,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let accepted_at: Option<DateTime<Utc>> = row
            .get::<_, Option<String>>(12)?
            .map(|s| DateTime::parse_from_rfc3339(&s))
            .transpose()
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    12,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?
            .map(|dt| dt.with_timezone(&Utc));

        let created_at_str: String = row.get(14)?;
        let created_at = DateTime::parse_from_rfc3339(&created_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    14,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let updated_at_str: String = row.get(15)?;
        let updated_at = DateTime::parse_from_rfc3339(&updated_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    15,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        Ok(PlannerMember {
            id: row.get(0)?,
            planner_id: row.get(1)?,
            member_id: row.get(2)?,
            role,
            can_create_transactions: row.get::<_, i64>(4)? != 0,
            can_edit_transactions: row.get::<_, i64>(5)? != 0,
            can_delete_transactions: row.get::<_, i64>(6)? != 0,
            can_view_financials: row.get::<_, i64>(7)? != 0,
            can_invite_members: row.get::<_, i64>(8)? != 0,
            is_active: row.get::<_, i64>(9)? != 0,
            invited_by_member_id: row.get(10)?,
            invited_at,
            accepted_at,
            accepted_by_member_id: row.get(13)?,
            created_at,
            updated_at,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Member;
    use crate::repositories::database::Database;
    use crate::repositories::MemberRepository;

    fn setup_db() -> Database {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        db.run_migrations().unwrap();
        db
    }

    fn create_test_member(db: &mut Database, name: &str) -> MemberId {
        let mut repo = MemberRepository::new(db);
        let member = Member::new(name);
        repo.create(&member).unwrap()
    }

    #[test]
    fn test_create_and_find() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let planner_member = PlannerMember::new_owner(1, member_id);

        let id = repo.create(&planner_member).unwrap();
        assert!(id > 0);

        let found = repo.find_by_id(id).unwrap();
        assert!(found.is_some());
        let found = found.unwrap();
        assert_eq!(found.planner_id, 1);
        assert_eq!(found.member_id, member_id);
        assert_eq!(found.role, PlannerRole::Owner);
        assert!(found.is_active);
    }

    #[test]
    fn test_find_by_planner_and_member() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let planner_member = PlannerMember::new_owner(1, member_id);
        repo.create(&planner_member).unwrap();

        let found = repo.find_by_planner_and_member(1, member_id).unwrap();
        assert!(found.is_some());

        let not_found = repo.find_by_planner_and_member(1, 999).unwrap();
        assert!(not_found.is_none());
    }

    #[test]
    fn test_find_by_planner() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Member 1");
        let member2 = create_test_member(&mut db, "Member 2");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        repo.create(&owner).unwrap();

        let member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        repo.create(&member).unwrap();

        let members = repo.find_by_planner(1).unwrap();
        assert_eq!(members.len(), 2);
    }

    #[test]
    fn test_find_active_for_planner() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Member 1");
        let member2 = create_test_member(&mut db, "Member 2");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        repo.create(&owner).unwrap();

        let mut member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        repo.create(&member).unwrap();

        // Only owner is active initially
        let active = repo.find_active_for_planner(1).unwrap();
        assert_eq!(active.len(), 1);

        // Activate the member
        let all = repo.find_by_planner(1).unwrap();
        let member_record = all.iter().find(|m| m.member_id == member2).unwrap();
        repo.activate(member_record.id, member2).unwrap();

        let active = repo.find_active_for_planner(1).unwrap();
        assert_eq!(active.len(), 2);
    }

    #[test]
    fn test_has_access() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let owner = PlannerMember::new_owner(1, member_id);
        repo.create(&owner).unwrap();

        assert!(repo.has_access(1, member_id).unwrap());
        assert!(!repo.has_access(1, 999).unwrap());
        assert!(!repo.has_access(999, member_id).unwrap());
    }

    #[test]
    fn test_is_owner() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Owner");
        let member2 = create_test_member(&mut db, "Member");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        repo.create(&owner).unwrap();

        let member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        repo.create(&member).unwrap();

        assert!(repo.is_owner(1, member1).unwrap());
        assert!(!repo.is_owner(1, member2).unwrap());
    }

    #[test]
    fn test_has_permission() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Owner");
        let member2 = create_test_member(&mut db, "Member");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        let owner_id = repo.create(&owner).unwrap();

        let member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        let member_id = repo.create(&member).unwrap();

        // Activate the member (simulating invitation acceptance)
        repo.activate(member_id, member2).unwrap();

        // Owner has all permissions
        assert!(repo
            .has_permission(1, member1, "create_transactions")
            .unwrap());
        assert!(repo
            .has_permission(1, member1, "delete_transactions")
            .unwrap());
        assert!(repo.has_permission(1, member1, "invite_members").unwrap());

        // Member has limited permissions
        assert!(repo
            .has_permission(1, member2, "create_transactions")
            .unwrap());
        assert!(!repo
            .has_permission(1, member2, "delete_transactions")
            .unwrap());
        assert!(!repo.has_permission(1, member2, "invite_members").unwrap());

        // Invalid permission returns false
        assert!(!repo
            .has_permission(1, member1, "invalid_permission")
            .unwrap());
    }

    #[test]
    fn test_update() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let mut planner_member = PlannerMember::new(1, member_id, PlannerRole::Member, None);
        let id = repo.create(&planner_member).unwrap();

        // Update role to admin
        planner_member.id = id;
        planner_member.set_role(PlannerRole::Admin);
        repo.update(&planner_member).unwrap();

        let updated = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(updated.role, PlannerRole::Admin);
        assert!(updated.can_edit_transactions);
        assert!(updated.can_invite_members);
    }

    #[test]
    fn test_deactivate() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let planner_member = PlannerMember::new_owner(1, member_id);
        let id = repo.create(&planner_member).unwrap();

        assert!(repo.has_access(1, member_id).unwrap());

        repo.deactivate(id).unwrap();

        assert!(!repo.has_access(1, member_id).unwrap());

        let deactivated = repo.find_by_id(id).unwrap().unwrap();
        assert!(!deactivated.is_active);
    }

    #[test]
    fn test_delete() {
        let mut db = setup_db();
        let member_id = create_test_member(&mut db, "Test Member");

        let mut repo = PlannerMemberRepository::new(&mut db);
        let planner_member = PlannerMember::new_owner(1, member_id);
        let id = repo.create(&planner_member).unwrap();

        repo.delete(id).unwrap();

        let deleted = repo.find_by_id(id).unwrap();
        assert!(deleted.is_none());
    }

    #[test]
    fn test_get_owner() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Owner");
        let member2 = create_test_member(&mut db, "Member");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        repo.create(&owner).unwrap();

        let member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        repo.create(&member).unwrap();

        let owner_record = repo.get_owner(1).unwrap();
        assert!(owner_record.is_some());
        assert_eq!(owner_record.unwrap().member_id, member1);
    }

    #[test]
    fn test_count_active_members() {
        let mut db = setup_db();
        let member1 = create_test_member(&mut db, "Member 1");
        let member2 = create_test_member(&mut db, "Member 2");

        let mut repo = PlannerMemberRepository::new(&mut db);

        let owner = PlannerMember::new_owner(1, member1);
        repo.create(&owner).unwrap();

        assert_eq!(repo.count_active_members(1).unwrap(), 1);

        let member = PlannerMember::new(1, member2, PlannerRole::Member, Some(member1));
        repo.create(&member).unwrap();

        // Member is not active yet
        assert_eq!(repo.count_active_members(1).unwrap(), 1);
    }
}
