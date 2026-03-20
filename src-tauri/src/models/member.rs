use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

/// Unique identifier for a member
pub type MemberId = i64;

/// Represents a person participating in the financial group
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Member {
    pub id: MemberId,
    pub name: String,
    pub email: Option<String>,
    pub created_at: DateTime<Utc>,
    pub is_active: bool,
}

impl Member {
    /// Creates a new member with the given name
    pub fn new(name: impl Into<String>) -> Self {
        let now = Utc::now();
        Self {
            id: 0, // Will be set by database
            name: name.into(),
            email: None,
            created_at: now,
            is_active: true,
        }
    }

    /// Creates a new member with email
    pub fn with_email(name: impl Into<String>, email: impl Into<String>) -> Self {
        let mut member = Self::new(name);
        member.email = Some(email.into());
        member
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_member_creation() {
        let member = Member::new("João");
        assert_eq!(member.name, "João");
        assert!(member.is_active);
        assert!(member.email.is_none());
    }

    #[test]
    fn test_member_with_email() {
        let member = Member::with_email("Maria", "maria@example.com");
        assert_eq!(member.name, "Maria");
        assert_eq!(member.email, Some("maria@example.com".to_string()));
    }
}
