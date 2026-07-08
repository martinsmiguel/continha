use chrono::{DateTime, Utc};
use rusqlite::params;

use crate::models::{Member, MemberId};
use crate::repositories::database::DatabaseError;

/// Repository for member CRUD operations
pub struct MemberRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> MemberRepository<'a> {
    /// Creates a new repository instance
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    /// Creates a new member in the database
    pub fn create(&mut self, member: &Member) -> Result<MemberId, DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "INSERT INTO members (name, email, created_at, is_active) 
             VALUES (?1, ?2, ?3, ?4)",
            params![
                member.name,
                member.email,
                member.created_at.to_rfc3339(),
                member.is_active as i64
            ],
        )?;

        let id = conn.last_insert_rowid();
        Ok(id)
    }

    /// Creates a member with an explicit ID (used for syncing catalog member IDs)
    pub fn create_with_id(&mut self, member: &Member) -> Result<MemberId, DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "INSERT INTO members (id, name, email, created_at, is_active) 
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                member.id,
                member.name,
                member.email,
                member.created_at.to_rfc3339(),
                member.is_active as i64
            ],
        )?;

        Ok(member.id)
    }

    /// Finds a member by ID
    pub fn find_by_id(&self, id: MemberId) -> Result<Option<Member>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn
            .prepare("SELECT id, name, email, created_at, is_active FROM members WHERE id = ?1")?;

        let member = stmt.query_row([id], |row| {
            let created_at_str: String = row.get(3)?;
            let created_at = DateTime::parse_from_rfc3339(&created_at_str)
                .map(|dt| dt.with_timezone(&Utc))
                .map_err(|e| {
                    rusqlite::Error::FromSqlConversionFailure(
                        3,
                        rusqlite::types::Type::Text,
                        Box::new(e),
                    )
                })?;

            Ok(Member {
                id: row.get(0)?,
                name: row.get(1)?,
                email: row.get(2)?,
                created_at,
                is_active: row.get::<_, i64>(4)? != 0,
            })
        });

        match member {
            Ok(m) => Ok(Some(m)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    /// Finds all members
    pub fn find_all(&self) -> Result<Vec<Member>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn
            .prepare("SELECT id, name, email, created_at, is_active FROM members ORDER BY name")?;

        let members = stmt.query_map([], |row| {
            let created_at_str: String = row.get(3)?;
            let created_at = DateTime::parse_from_rfc3339(&created_at_str)
                .map(|dt| dt.with_timezone(&Utc))
                .map_err(|e| {
                    rusqlite::Error::FromSqlConversionFailure(
                        3,
                        rusqlite::types::Type::Text,
                        Box::new(e),
                    )
                })?;

            Ok(Member {
                id: row.get(0)?,
                name: row.get(1)?,
                email: row.get(2)?,
                created_at,
                is_active: row.get::<_, i64>(4)? != 0,
            })
        })?;

        members.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Finds all active members
    pub fn find_active(&self) -> Result<Vec<Member>, DatabaseError> {
        let conn = self.db.connection()?;

        let mut stmt = conn.prepare(
            "SELECT id, name, email, created_at, is_active FROM members WHERE is_active = 1 ORDER BY name"
        )?;

        let members = stmt.query_map([], |row| {
            let created_at_str: String = row.get(3)?;
            let created_at = DateTime::parse_from_rfc3339(&created_at_str)
                .map(|dt| dt.with_timezone(&Utc))
                .map_err(|e| {
                    rusqlite::Error::FromSqlConversionFailure(
                        3,
                        rusqlite::types::Type::Text,
                        Box::new(e),
                    )
                })?;

            Ok(Member {
                id: row.get(0)?,
                name: row.get(1)?,
                email: row.get(2)?,
                created_at,
                is_active: row.get::<_, i64>(4)? != 0,
            })
        })?;

        members.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    /// Updates an existing member
    pub fn update(&mut self, member: &Member) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute(
            "UPDATE members SET name = ?1, email = ?2, is_active = ?3 WHERE id = ?4",
            params![
                member.name,
                member.email,
                member.is_active as i64,
                member.id
            ],
        )?;

        Ok(())
    }

    /// Soft-deletes a member by setting is_active to false
    pub fn deactivate(&mut self, id: MemberId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute("UPDATE members SET is_active = 0 WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Hard-deletes a member (use with caution)
    pub fn delete(&mut self, id: MemberId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;

        conn.execute("DELETE FROM members WHERE id = ?1", [id])?;

        Ok(())
    }

    /// Returns the count of members
    pub fn count(&self) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row("SELECT COUNT(*) FROM members", [], |row| row.get(0))?;

        Ok(count)
    }

    /// Returns the count of active members
    pub fn count_active(&self) -> Result<i64, DatabaseError> {
        let conn = self.db.connection()?;

        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM members WHERE is_active = 1",
            [],
            |row| row.get(0),
        )?;

        Ok(count)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::repositories::database::Database;

    fn setup_db() -> Database {
        let mut db = Database::new();
        db.connect_in_memory().unwrap();
        db.run_migrations().unwrap();
        db
    }

    #[test]
    fn test_create_and_find() {
        let mut db = setup_db();
        let mut repo = MemberRepository::new(&mut db);

        let member = Member::new("João Silva");
        let id = repo.create(&member).unwrap();

        let found = repo.find_by_id(id).unwrap();
        assert!(found.is_some());
        let found = found.unwrap();
        assert_eq!(found.name, "João Silva");
        assert_eq!(found.id, id);
    }

    #[test]
    fn test_find_all() {
        let mut db = setup_db();
        let mut repo = MemberRepository::new(&mut db);

        let member1 = Member::new("João");
        let member2 = Member::new("Maria");

        repo.create(&member1).unwrap();
        repo.create(&member2).unwrap();

        let all = repo.find_all().unwrap();
        assert_eq!(all.len(), 2);
    }

    #[test]
    fn test_update() {
        let mut db = setup_db();
        let mut repo = MemberRepository::new(&mut db);

        let mut member = Member::new("João");
        let id = repo.create(&member).unwrap();

        member.id = id;
        member.name = "João Silva".to_string();
        member.email = Some("joao@email.com".to_string());

        repo.update(&member).unwrap();

        let updated = repo.find_by_id(id).unwrap().unwrap();
        assert_eq!(updated.name, "João Silva");
        assert_eq!(updated.email, Some("joao@email.com".to_string()));
    }

    #[test]
    fn test_deactivate() {
        let mut db = setup_db();
        let mut repo = MemberRepository::new(&mut db);

        let member = Member::new("João");
        let id = repo.create(&member).unwrap();

        repo.deactivate(id).unwrap();

        let found = repo.find_by_id(id).unwrap().unwrap();
        assert!(!found.is_active);

        // Should not appear in active list
        let active = repo.find_active().unwrap();
        assert!(active.is_empty());
    }

    #[test]
    fn test_count() {
        let mut db = setup_db();
        let mut repo = MemberRepository::new(&mut db);

        assert_eq!(repo.count().unwrap(), 0);

        let member = Member::new("João");
        repo.create(&member).unwrap();

        assert_eq!(repo.count().unwrap(), 1);
        assert_eq!(repo.count_active().unwrap(), 1);
    }
}
