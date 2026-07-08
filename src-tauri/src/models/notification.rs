use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

pub type NotificationId = i64;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Notification {
    pub id: NotificationId,
    pub recipient_member_id: i64,
    pub notification_type: String,
    pub title: String,
    pub message: String,
    pub planner_db_path: String,
    pub planner_name: String,
    pub invitation_token: String,
    pub sender_name: String,
    pub is_read: bool,
    pub created_at: DateTime<Utc>,
}

impl Notification {
    pub fn new_invitation(
        recipient_member_id: i64,
        planner_db_path: String,
        planner_name: String,
        invitation_token: String,
        sender_name: String,
    ) -> Self {
        Self {
            id: 0,
            recipient_member_id,
            notification_type: "invitation".to_string(),
            title: format!("Convite para {}", planner_name),
            message: format!("{} convidou voce para participar do quadro {}", sender_name, planner_name),
            planner_db_path,
            planner_name,
            invitation_token,
            sender_name,
            is_read: false,
            created_at: Utc::now(),
        }
    }
}
