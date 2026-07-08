use chrono::{DateTime, Utc};
use rusqlite::params;

use crate::models::{Notification, NotificationId};
use crate::repositories::database::DatabaseError;

pub struct NotificationRepository<'a> {
    db: &'a mut crate::repositories::database::Database,
}

impl<'a> NotificationRepository<'a> {
    pub fn new(db: &'a mut crate::repositories::database::Database) -> Self {
        Self { db }
    }

    pub fn create(&mut self, notification: &Notification) -> Result<NotificationId, DatabaseError> {
        let conn = self.db.connection()?;
        conn.execute(
            "INSERT INTO notifications (recipient_member_id, notification_type, title, message, planner_db_path, planner_name, invitation_token, sender_name, is_read, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            params![
                notification.recipient_member_id,
                notification.notification_type,
                notification.title,
                notification.message,
                notification.planner_db_path,
                notification.planner_name,
                notification.invitation_token,
                notification.sender_name,
                notification.is_read as i64,
                notification.created_at.to_rfc3339(),
            ],
        )?;
        let id = conn.last_insert_rowid();
        Ok(id)
    }

    pub fn find_by_recipient(&self, recipient_member_id: i64) -> Result<Vec<Notification>, DatabaseError> {
        let conn = self.db.connection()?;
        let mut stmt = conn.prepare(
            "SELECT id, recipient_member_id, notification_type, title, message, planner_db_path, planner_name, invitation_token, sender_name, is_read, created_at
             FROM notifications WHERE recipient_member_id = ?1 ORDER BY created_at DESC",
        )?;
        let rows = stmt.query_map([recipient_member_id], |row| {
            let created_at_str: String = row.get(10)?;
            let created_at = DateTime::parse_from_rfc3339(&created_at_str)
                .map(|dt| dt.with_timezone(&Utc))
                .map_err(|e| {
                    rusqlite::Error::FromSqlConversionFailure(10, rusqlite::types::Type::Text, Box::new(e))
                })?;
            Ok(Notification {
                id: row.get(0)?,
                recipient_member_id: row.get(1)?,
                notification_type: row.get(2)?,
                title: row.get(3)?,
                message: row.get(4)?,
                planner_db_path: row.get(5)?,
                planner_name: row.get(6)?,
                invitation_token: row.get(7)?,
                sender_name: row.get(8)?,
                is_read: row.get::<_, i64>(9)? != 0,
                created_at,
            })
        })?;
        rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.into())
    }

    pub fn mark_read(&mut self, id: NotificationId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        conn.execute("UPDATE notifications SET is_read = 1 WHERE id = ?1", [id])?;
        Ok(())
    }

    pub fn delete(&mut self, id: NotificationId) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        conn.execute("DELETE FROM notifications WHERE id = ?1", [id])?;
        Ok(())
    }

    pub fn delete_by_token(&mut self, token: &str) -> Result<(), DatabaseError> {
        let conn = self.db.connection()?;
        conn.execute("DELETE FROM notifications WHERE invitation_token = ?1", [token])?;
        Ok(())
    }
}
