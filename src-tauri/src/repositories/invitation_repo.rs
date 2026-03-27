use chrono::{DateTime, Utc};
use rusqlite::params;
use std::str::FromStr;

use crate::models::invitation::{Invitation, InvitationId, InvitationStatus};
use crate::models::planner_member::{PlannerId, PlannerRole};
use crate::models::MemberId;
use crate::repositories::database::DatabaseError;

/// Repository for invitation CRUD operations
pub struct InvitationRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> InvitationRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    /// Creates a new invitation in the database
    pub fn create(&mut self, invitation: &Invitation) -> Result<InvitationId, DatabaseError> {
        let conn = self.db.connection()?;

        let role_str = invitation.role.to_string();
        let status_str = invitation.status.to_string();

        conn.execute(
            "INSERT INTO invitations (
                planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
            params![
                invitation.planner_id,
                invitation.sender_member_id,
                invitation.recipient_member_id,
                invitation.token,
                invitation.email,
                invitation.message,
                role_str,
                status_str,
                invitation.attempts_count,
                invitation.created_at.to_rfc3339(),
                invitation.expires_at.to_rfc3339(),
                invitation.sent_at.as_ref().map(|d| d.to_rfc3339()),
                invitation.accepted_at.as_ref().map(|d| d.to_rfc3339()),
                invitation.cancelled_at.as_ref().map(|d| d.to_rfc3339()),
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Finds an invitation by ID
    pub fn find_by_id(&self, id: InvitationId) -> Result<Option<Invitation>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            FROM invitations WHERE id = ?1",
        )?;

        let invitation = stmt.query_row([id], |row| self.row_to_invitation(row));

        match invitation {
            Ok(i) => Ok(Some(i)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds an invitation by token
    pub fn find_by_token(&self, token: &str) -> Result<Option<Invitation>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            FROM invitations WHERE token = ?1",
        )?;

        let invitation = stmt.query_row([token], |row| self.row_to_invitation(row));

        match invitation {
            Ok(i) => Ok(Some(i)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds pending invitations for a planner
    pub fn find_pending_for_planner(
        &self,
        planner_id: PlannerId,
    ) -> Result<Vec<Invitation>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            FROM invitations 
            WHERE planner_id = ?1 AND status = 'pending'
            ORDER BY created_at DESC",
        )?;

        let invitations = stmt.query_map([planner_id], |row| self.row_to_invitation(row))?;

        invitations
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds pending invitations for a member (recipient)
    pub fn find_pending_for_recipient(
        &self,
        recipient_member_id: MemberId,
    ) -> Result<Vec<Invitation>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            FROM invitations 
            WHERE recipient_member_id = ?1 AND status = 'pending'
            ORDER BY created_at DESC",
        )?;

        let invitations =
            stmt.query_map([recipient_member_id], |row| self.row_to_invitation(row))?;

        invitations
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Finds all invitations sent by a member
    pub fn find_by_sender(
        &self,
        sender_member_id: MemberId,
    ) -> Result<Vec<Invitation>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT 
                id, planner_id, sender_member_id, recipient_member_id,
                token, email, message, role, status, attempts_count,
                created_at, expires_at, sent_at, accepted_at, cancelled_at
            FROM invitations 
            WHERE sender_member_id = ?1
            ORDER BY created_at DESC",
        )?;

        let invitations = stmt.query_map([sender_member_id], |row| self.row_to_invitation(row))?;

        invitations
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.into())
    }

    /// Updates an invitation status
    pub fn update_status(
        &mut self,
        id: InvitationId,
        status: InvitationStatus,
    ) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        let status_str = status.to_string();
        let now = Utc::now();

        let update_field = match status {
            InvitationStatus::Accepted => "accepted_at",
            InvitationStatus::Cancelled => "cancelled_at",
            _ => "updated_at",
        };

        let query = format!(
            "UPDATE invitations SET status = ?1, {} = ?2 WHERE id = ?3",
            update_field
        );

        conn.execute(&query, params![status_str, now.to_rfc3339(), id])?;

        Ok(())
    }

    /// Marks an invitation as sent
    pub fn mark_sent(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "UPDATE invitations SET sent_at = ?1 WHERE id = ?2",
            params![Utc::now().to_rfc3339(), id],
        )?;

        Ok(())
    }

    /// Increments the attempts count
    pub fn increment_attempts(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "UPDATE invitations SET attempts_count = attempts_count + 1 WHERE id = ?1",
            [id],
        )?;

        Ok(())
    }

    /// Accepts an invitation
    pub fn accept(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        self.update_status(id, InvitationStatus::Accepted)
    }

    /// Cancels an invitation
    pub fn cancel(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        self.update_status(id, InvitationStatus::Cancelled)
    }

    /// Expires an invitation
    pub fn expire(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        self.update_status(id, InvitationStatus::Expired)
    }

    /// Expires all invitations past their expiration date
    pub fn expire_old_invitations(&mut self) -> Result<usize, DatabaseError> {
        let conn = self.db.connection()?;

        let now = Utc::now().to_rfc3339();

        let count = conn.execute(
            "UPDATE invitations SET status = 'expired' 
             WHERE status = 'pending' AND expires_at < ?1",
            [&now],
        )?;

        Ok(count)
    }

    /// Deletes an invitation
    pub fn delete(&mut self, id: InvitationId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute("DELETE FROM invitations WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Deletes all invitations for a planner
    pub fn delete_by_planner(&mut self, planner_id: PlannerId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "DELETE FROM invitations WHERE planner_id = ?1",
            [planner_id],
        )?;

        Ok(())
    }

    /// Counts pending invitations for a planner
    pub fn count_pending_for_planner(&self, planner_id: PlannerId) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM invitations WHERE planner_id = ?1 AND status = 'pending'",
            [planner_id],
            |row| row.get(0),
        )?;

        Ok(count)
    }

    /// Helper function to convert a database row to Invitation
    fn row_to_invitation(&self, row: &rusqlite::Row) -> Result<Invitation, rusqlite::Error> {
        let role_str: String = row.get(7)?;
        let role = PlannerRole::from_str(&role_str).map_err(|e| {
            rusqlite::Error::FromSqlConversionFailure(
                7,
                rusqlite::types::Type::Text,
                Box::new(std::io::Error::new(std::io::ErrorKind::InvalidData, e)),
            )
        })?;

        let status_str: String = row.get(8)?;
        let status = InvitationStatus::from_str(&status_str).map_err(|e| {
            rusqlite::Error::FromSqlConversionFailure(
                8,
                rusqlite::types::Type::Text,
                Box::new(std::io::Error::new(std::io::ErrorKind::InvalidData, e)),
            )
        })?;

        let created_at_str: String = row.get(10)?;
        let created_at = DateTime::parse_from_rfc3339(&created_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    10,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let expires_at_str: String = row.get(11)?;
        let expires_at = DateTime::parse_from_rfc3339(&expires_at_str)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    11,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?;

        let sent_at: Option<DateTime<Utc>> = row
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

        let accepted_at: Option<DateTime<Utc>> = row
            .get::<_, Option<String>>(13)?
            .map(|s| DateTime::parse_from_rfc3339(&s))
            .transpose()
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    13,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?
            .map(|dt| dt.with_timezone(&Utc));

        let cancelled_at: Option<DateTime<Utc>> = row
            .get::<_, Option<String>>(14)?
            .map(|s| DateTime::parse_from_rfc3339(&s))
            .transpose()
            .map_err(|e| {
                rusqlite::Error::FromSqlConversionFailure(
                    14,
                    rusqlite::types::Type::Text,
                    Box::new(e),
                )
            })?
            .map(|dt| dt.with_timezone(&Utc));

        Ok(Invitation {
            id: row.get(0)?,
            planner_id: row.get(1)?,
            sender_member_id: row.get(2)?,
            recipient_member_id: row.get(3)?,
            token: row.get(4)?,
            email: row.get(5)?,
            message: row.get(6)?,
            role,
            status,
            attempts_count: row.get(9)?,
            created_at,
            expires_at,
            sent_at,
            accepted_at,
            cancelled_at,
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
        let sender_id = create_test_member(&mut db, "Sender");
        let recipient_id = create_test_member(&mut db, "Recipient");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(
            1,
            sender_id,
            Some(recipient_id),
            Some("test@example.com".to_string()),
            Some("Join our planner!".to_string()),
            PlannerRole::Member,
        );

        let id = repo.create(&invitation).unwrap();
        assert!(id > 0);

        let found = repo.find_by_id(id).unwrap();
        assert!(found.is_some());
        let found = found.unwrap();
        assert_eq!(found.planner_id, 1);
        assert_eq!(found.sender_member_id, sender_id);
        assert_eq!(found.recipient_member_id, Some(recipient_id));
        assert_eq!(found.role, PlannerRole::Member);
        assert_eq!(found.status, InvitationStatus::Pending);
    }

    #[test]
    fn test_find_by_token() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
        let id = repo.create(&invitation).unwrap();

        let found = repo.find_by_token(&invitation.token).unwrap();
        assert!(found.is_some());
        assert_eq!(found.unwrap().id, id);

        let not_found = repo.find_by_token("invalid-token").unwrap();
        assert!(not_found.is_none());
    }

    #[test]
    fn test_find_pending_for_planner() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");
        let recipient1 = create_test_member(&mut db, "Recipient 1");
        let recipient2 = create_test_member(&mut db, "Recipient 2");

        let mut repo = InvitationRepository::new(&mut db);

        let invitation1 = Invitation::new(
            1,
            sender_id,
            Some(recipient1),
            None,
            None,
            PlannerRole::Member,
        );
        repo.create(&invitation1).unwrap();

        let invitation2 = Invitation::new(
            1,
            sender_id,
            Some(recipient2),
            None,
            None,
            PlannerRole::Admin,
        );
        repo.create(&invitation2).unwrap();

        let invitation3 = Invitation::new(2, sender_id, None, None, None, PlannerRole::Member);
        repo.create(&invitation3).unwrap();

        let pending = repo.find_pending_for_planner(1).unwrap();
        assert_eq!(pending.len(), 2);
    }

    #[test]
    fn test_find_pending_for_recipient() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");
        let recipient_id = create_test_member(&mut db, "Recipient");

        let mut repo = InvitationRepository::new(&mut db);

        let invitation = Invitation::new(
            1,
            sender_id,
            Some(recipient_id),
            None,
            None,
            PlannerRole::Member,
        );
        repo.create(&invitation).unwrap();

        let pending = repo.find_pending_for_recipient(recipient_id).unwrap();
        assert_eq!(pending.len(), 1);
        assert_eq!(pending[0].planner_id, 1);
    }

    #[test]
    fn test_accept_invitation() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");
        let recipient_id = create_test_member(&mut db, "Recipient");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(
            1,
            sender_id,
            Some(recipient_id),
            None,
            None,
            PlannerRole::Member,
        );
        let id = repo.create(&invitation).unwrap();

        assert_eq!(invitation.status, InvitationStatus::Pending);
        assert!(invitation.accepted_at.is_none());

        repo.accept(id).unwrap();

        let accepted = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(accepted.status, InvitationStatus::Accepted);
        assert!(accepted.accepted_at.is_some());
    }

    #[test]
    fn test_cancel_invitation() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
        let id = repo.create(&invitation).unwrap();

        repo.cancel(id).unwrap();

        let cancelled = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(cancelled.status, InvitationStatus::Cancelled);
        assert!(cancelled.cancelled_at.is_some());
    }

    #[test]
    fn test_expire_old_invitations() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        // Create a pending invitation
        let invitation_id = {
            let mut repo = InvitationRepository::new(&mut db);
            let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
            repo.create(&invitation).unwrap()
        };

        // Manually set expiration to past
        {
            let conn = db.connection_mut().unwrap();
            let past_date = (Utc::now() - chrono::Duration::days(8)).to_rfc3339();
            conn.execute(
                "UPDATE invitations SET expires_at = ?1 WHERE id = ?2",
                [&past_date, &invitation_id.to_string()],
            )
            .unwrap();
        }

        // Now expire old invitations
        let mut repo = InvitationRepository::new(&mut db);
        let expired_count = repo.expire_old_invitations().unwrap();
        assert_eq!(expired_count, 1);

        let expired = repo.find_by_id(invitation_id).unwrap().unwrap();
        assert_eq!(expired.status, InvitationStatus::Expired);
    }

    #[test]
    fn test_mark_sent() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
        let id = repo.create(&invitation).unwrap();

        assert!(invitation.sent_at.is_none());

        repo.mark_sent(id).unwrap();

        let sent = repo.find_by_id(id).unwrap().unwrap();
        assert!(sent.sent_at.is_some());
    }

    #[test]
    fn test_increment_attempts() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
        let id = repo.create(&invitation).unwrap();

        assert_eq!(invitation.attempts_count, 0);

        repo.increment_attempts(id).unwrap();
        repo.increment_attempts(id).unwrap();

        let updated = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(updated.attempts_count, 2);
    }

    #[test]
    fn test_delete() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");

        let mut repo = InvitationRepository::new(&mut db);
        let invitation = Invitation::new(1, sender_id, None, None, None, PlannerRole::Member);
        let id = repo.create(&invitation).unwrap();

        repo.delete(id).unwrap();

        let deleted = repo.find_by_id(id).unwrap();
        assert!(deleted.is_none());
    }

    #[test]
    fn test_count_pending_for_planner() {
        let mut db = setup_db();
        let sender_id = create_test_member(&mut db, "Sender");
        let recipient = create_test_member(&mut db, "Recipient");

        let mut repo = InvitationRepository::new(&mut db);

        assert_eq!(repo.count_pending_for_planner(1).unwrap(), 0);

        let invitation = Invitation::new(
            1,
            sender_id,
            Some(recipient),
            None,
            None,
            PlannerRole::Member,
        );
        repo.create(&invitation).unwrap();

        assert_eq!(repo.count_pending_for_planner(1).unwrap(), 1);
    }
}
