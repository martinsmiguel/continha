use chrono::{DateTime, Duration, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::models::planner_member::{PlannerId, PlannerRole};
use crate::models::MemberId;

/// Unique identifier for an invitation
pub type InvitationId = i64;

/// Default invitation expiration in days
const DEFAULT_INVITATION_EXPIRATION_DAYS: i64 = 7;

/// Represents the status of an invitation
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum InvitationStatus {
    Pending,
    Accepted,
    Expired,
    Cancelled,
}

impl std::fmt::Display for InvitationStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            InvitationStatus::Pending => write!(f, "pending"),
            InvitationStatus::Accepted => write!(f, "accepted"),
            InvitationStatus::Expired => write!(f, "expired"),
            InvitationStatus::Cancelled => write!(f, "cancelled"),
        }
    }
}

impl std::str::FromStr for InvitationStatus {
    type Err = String;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s.to_lowercase().as_str() {
            "pending" => Ok(InvitationStatus::Pending),
            "accepted" => Ok(InvitationStatus::Accepted),
            "expired" => Ok(InvitationStatus::Expired),
            "cancelled" => Ok(InvitationStatus::Cancelled),
            _ => Err(format!("Invalid invitation status: {}", s)),
        }
    }
}

/// Represents an invitation to join a planner
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Invitation {
    pub id: InvitationId,
    pub planner_id: PlannerId,
    pub sender_member_id: MemberId,
    pub recipient_member_id: Option<MemberId>,
    pub token: String,
    pub email: Option<String>,
    pub message: Option<String>,
    pub role: PlannerRole,
    pub status: InvitationStatus,
    pub attempts_count: i32,
    pub created_at: DateTime<Utc>,
    pub expires_at: DateTime<Utc>,
    pub sent_at: Option<DateTime<Utc>>,
    pub accepted_at: Option<DateTime<Utc>>,
    pub cancelled_at: Option<DateTime<Utc>>,
}

impl Invitation {
    /// Creates a new invitation with a unique token
    pub fn new(
        planner_id: PlannerId,
        sender_member_id: MemberId,
        recipient_member_id: Option<MemberId>,
        email: Option<String>,
        message: Option<String>,
        role: PlannerRole,
    ) -> Self {
        let now = Utc::now();
        let token = Uuid::new_v4().to_string();

        Self {
            id: 0, // Will be set by database
            planner_id,
            sender_member_id,
            recipient_member_id,
            token,
            email,
            message,
            role,
            status: InvitationStatus::Pending,
            attempts_count: 0,
            created_at: now,
            expires_at: now + Duration::days(DEFAULT_INVITATION_EXPIRATION_DAYS),
            sent_at: None,
            accepted_at: None,
            cancelled_at: None,
        }
    }

    /// Marks the invitation as sent
    pub fn mark_sent(&mut self) {
        self.sent_at = Some(Utc::now());
    }

    /// Increments the attempts count
    pub fn increment_attempts(&mut self) {
        self.attempts_count += 1;
    }

    /// Accepts the invitation
    pub fn accept(&mut self) {
        self.status = InvitationStatus::Accepted;
        self.accepted_at = Some(Utc::now());
    }

    /// Cancels the invitation
    pub fn cancel(&mut self) {
        self.status = InvitationStatus::Cancelled;
        self.cancelled_at = Some(Utc::now());
    }

    /// Expires the invitation
    pub fn expire(&mut self) {
        self.status = InvitationStatus::Expired;
    }

    /// Checks if the invitation is expired
    pub fn is_expired(&self) -> bool {
        Utc::now() > self.expires_at
    }

    /// Checks if the invitation is still valid (pending and not expired)
    pub fn is_valid(&self) -> bool {
        self.status == InvitationStatus::Pending && !self.is_expired()
    }

    /// Returns the number of days until expiration
    pub fn days_until_expiration(&self) -> i64 {
        let now = Utc::now();
        if now > self.expires_at {
            0
        } else {
            (self.expires_at - now).num_days()
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::str::FromStr;

    #[test]
    fn test_invitation_status_from_str() {
        assert_eq!(
            InvitationStatus::from_str("pending").unwrap(),
            InvitationStatus::Pending
        );
        assert_eq!(
            InvitationStatus::from_str("PENDING").unwrap(),
            InvitationStatus::Pending
        );
        assert_eq!(
            InvitationStatus::from_str("accepted").unwrap(),
            InvitationStatus::Accepted
        );
        assert_eq!(
            InvitationStatus::from_str("expired").unwrap(),
            InvitationStatus::Expired
        );
        assert_eq!(
            InvitationStatus::from_str("cancelled").unwrap(),
            InvitationStatus::Cancelled
        );
        assert!(InvitationStatus::from_str("invalid").is_err());
    }

    #[test]
    fn test_invitation_creation() {
        let invitation = Invitation::new(
            1,
            2,
            Some(3),
            Some("test@example.com".to_string()),
            Some("Join our planner!".to_string()),
            PlannerRole::Member,
        );

        assert_eq!(invitation.planner_id, 1);
        assert_eq!(invitation.sender_member_id, 2);
        assert_eq!(invitation.recipient_member_id, Some(3));
        assert_eq!(invitation.email, Some("test@example.com".to_string()));
        assert_eq!(invitation.message, Some("Join our planner!".to_string()));
        assert_eq!(invitation.role, PlannerRole::Member);
        assert_eq!(invitation.status, InvitationStatus::Pending);
        assert!(!invitation.token.is_empty());
        assert_eq!(invitation.attempts_count, 0);
    }

    #[test]
    fn test_invitation_without_recipient() {
        let invitation = Invitation::new(
            1,
            2,
            None,
            Some("test@example.com".to_string()),
            None,
            PlannerRole::Admin,
        );

        assert_eq!(invitation.recipient_member_id, None);
        assert_eq!(invitation.role, PlannerRole::Admin);
    }

    #[test]
    fn test_invitation_mark_sent() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert!(invitation.sent_at.is_none());

        invitation.mark_sent();
        assert!(invitation.sent_at.is_some());
    }

    #[test]
    fn test_invitation_increment_attempts() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert_eq!(invitation.attempts_count, 0);

        invitation.increment_attempts();
        assert_eq!(invitation.attempts_count, 1);

        invitation.increment_attempts();
        assert_eq!(invitation.attempts_count, 2);
    }

    #[test]
    fn test_invitation_accept() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert_eq!(invitation.status, InvitationStatus::Pending);
        assert!(invitation.accepted_at.is_none());

        invitation.accept();
        assert_eq!(invitation.status, InvitationStatus::Accepted);
        assert!(invitation.accepted_at.is_some());
    }

    #[test]
    fn test_invitation_cancel() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert_eq!(invitation.status, InvitationStatus::Pending);
        assert!(invitation.cancelled_at.is_none());

        invitation.cancel();
        assert_eq!(invitation.status, InvitationStatus::Cancelled);
        assert!(invitation.cancelled_at.is_some());
    }

    #[test]
    fn test_invitation_expire() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert_eq!(invitation.status, InvitationStatus::Pending);

        invitation.expire();
        assert_eq!(invitation.status, InvitationStatus::Expired);
    }

    #[test]
    fn test_invitation_is_expired() {
        let mut invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);

        // Should not be expired immediately after creation
        assert!(!invitation.is_expired());

        // Expire it manually
        invitation.expire();

        // Note: is_expired checks the expires_at date, not the status
        // After expire(), status changes but expires_at is still in the future
        // So we need to set expires_at to past
        invitation.expires_at = Utc::now() - Duration::days(1);
        assert!(invitation.is_expired());
    }

    #[test]
    fn test_invitation_is_valid() {
        let invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        assert!(invitation.is_valid());

        let mut expired = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        expired.expires_at = Utc::now() - Duration::days(1);
        assert!(!expired.is_valid());

        let mut accepted = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        accepted.accept();
        assert!(!accepted.is_valid());

        let mut cancelled = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        cancelled.cancel();
        assert!(!cancelled.is_valid());
    }

    #[test]
    fn test_invitation_days_until_expiration() {
        let invitation = Invitation::new(1, 2, None, None, None, PlannerRole::Member);

        // Should be approximately 7 days (the default)
        let days = invitation.days_until_expiration();
        assert!((6..=7).contains(&days));

        // Create an expired invitation
        let mut expired = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        expired.expires_at = Utc::now() - Duration::days(1);
        assert_eq!(expired.days_until_expiration(), 0);
    }

    #[test]
    fn test_invitation_token_is_unique() {
        let invitation1 = Invitation::new(1, 2, None, None, None, PlannerRole::Member);
        let invitation2 = Invitation::new(1, 2, None, None, None, PlannerRole::Member);

        assert_ne!(invitation1.token, invitation2.token);
        assert!(!invitation1.token.is_empty());
        assert!(!invitation2.token.is_empty());
    }
}
