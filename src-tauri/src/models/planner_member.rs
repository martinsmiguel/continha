use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::models::MemberId;

/// Unique identifier for a planner
pub type PlannerId = i64;

/// Unique identifier for a planner member relationship
pub type PlannerMemberId = i64;

/// Represents the role of a member in a planner
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum PlannerRole {
    Owner,
    Admin,
    Member,
}

impl PlannerRole {
    /// Returns true if the role can invite members
    pub fn can_invite(&self) -> bool {
        matches!(self, PlannerRole::Owner | PlannerRole::Admin)
    }

    /// Returns true if the role can delete transactions
    pub fn can_delete_transactions(&self) -> bool {
        matches!(self, PlannerRole::Owner)
    }

    /// Returns true if the role can manage permissions
    pub fn can_manage_permissions(&self) -> bool {
        matches!(self, PlannerRole::Owner)
    }

    /// Returns the default permissions for this role
    pub fn default_permissions(&self) -> RolePermissions {
        match self {
            PlannerRole::Owner => RolePermissions {
                can_create_transactions: true,
                can_edit_transactions: true,
                can_delete_transactions: true,
                can_view_financials: true,
                can_invite_members: true,
            },
            PlannerRole::Admin => RolePermissions {
                can_create_transactions: true,
                can_edit_transactions: true,
                can_delete_transactions: true,
                can_view_financials: true,
                can_invite_members: true,
            },
            PlannerRole::Member => RolePermissions {
                can_create_transactions: true,
                can_edit_transactions: false,
                can_delete_transactions: false,
                can_view_financials: true,
                can_invite_members: false,
            },
        }
    }
}

impl std::fmt::Display for PlannerRole {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            PlannerRole::Owner => write!(f, "owner"),
            PlannerRole::Admin => write!(f, "admin"),
            PlannerRole::Member => write!(f, "member"),
        }
    }
}

impl std::str::FromStr for PlannerRole {
    type Err = String;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s.to_lowercase().as_str() {
            "owner" => Ok(PlannerRole::Owner),
            "admin" => Ok(PlannerRole::Admin),
            "member" => Ok(PlannerRole::Member),
            _ => Err(format!("Invalid planner role: {}", s)),
        }
    }
}

/// Represents the permissions associated with a role
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RolePermissions {
    pub can_create_transactions: bool,
    pub can_edit_transactions: bool,
    pub can_delete_transactions: bool,
    pub can_view_financials: bool,
    pub can_invite_members: bool,
}

/// Represents a member's relationship with a planner
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlannerMember {
    pub id: PlannerMemberId,
    pub planner_id: PlannerId,
    pub member_id: MemberId,
    pub role: PlannerRole,
    pub can_create_transactions: bool,
    pub can_edit_transactions: bool,
    pub can_delete_transactions: bool,
    pub can_view_financials: bool,
    pub can_invite_members: bool,
    pub is_active: bool,
    pub invited_by_member_id: Option<MemberId>,
    pub invited_at: DateTime<Utc>,
    pub accepted_at: Option<DateTime<Utc>>,
    pub accepted_by_member_id: Option<MemberId>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

impl PlannerMember {
    /// Creates a new planner member with the given role
    pub fn new(
        planner_id: PlannerId,
        member_id: MemberId,
        role: PlannerRole,
        invited_by: Option<MemberId>,
    ) -> Self {
        let now = Utc::now();
        let permissions = role.default_permissions();

        Self {
            id: 0, // Will be set by database
            planner_id,
            member_id,
            role,
            can_create_transactions: permissions.can_create_transactions,
            can_edit_transactions: permissions.can_edit_transactions,
            can_delete_transactions: permissions.can_delete_transactions,
            can_view_financials: permissions.can_view_financials,
            can_invite_members: permissions.can_invite_members,
            is_active: false, // Starts inactive until invitation is accepted
            invited_by_member_id: invited_by,
            invited_at: now,
            accepted_at: None,
            accepted_by_member_id: None,
            created_at: now,
            updated_at: now,
        }
    }

    /// Creates a new owner member (automatically active)
    pub fn new_owner(planner_id: PlannerId, member_id: MemberId) -> Self {
        let mut member = Self::new(planner_id, member_id, PlannerRole::Owner, None);
        member.is_active = true;
        member.accepted_at = Some(Utc::now());
        member.accepted_by_member_id = Some(member_id);
        member
    }

    /// Activates the membership (when invitation is accepted)
    pub fn activate(&mut self, accepted_by: MemberId) {
        self.is_active = true;
        self.accepted_at = Some(Utc::now());
        self.accepted_by_member_id = Some(accepted_by);
        self.updated_at = Utc::now();
    }

    /// Deactivates the membership
    pub fn deactivate(&mut self) {
        self.is_active = false;
        self.updated_at = Utc::now();
    }

    /// Updates the role and associated permissions
    pub fn set_role(&mut self, role: PlannerRole) {
        self.role = role.clone();
        let permissions = role.default_permissions();
        self.can_create_transactions = permissions.can_create_transactions;
        self.can_edit_transactions = permissions.can_edit_transactions;
        self.can_delete_transactions = permissions.can_delete_transactions;
        self.can_view_financials = permissions.can_view_financials;
        self.can_invite_members = permissions.can_invite_members;
        self.updated_at = Utc::now();
    }

    /// Checks if the member has a specific permission
    pub fn has_permission(&self, permission: &str) -> bool {
        match permission {
            "create_transactions" => self.can_create_transactions,
            "edit_transactions" => self.can_edit_transactions,
            "delete_transactions" => self.can_delete_transactions,
            "view_financials" => self.can_view_financials,
            "invite_members" => self.can_invite_members,
            _ => false,
        }
    }

    /// Returns true if this member is the owner
    pub fn is_owner(&self) -> bool {
        self.role == PlannerRole::Owner
    }

    /// Returns true if this member can manage other members
    pub fn can_manage_members(&self) -> bool {
        matches!(self.role, PlannerRole::Owner | PlannerRole::Admin)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::str::FromStr;

    #[test]
    fn test_planner_role_can_invite() {
        assert!(PlannerRole::Owner.can_invite());
        assert!(PlannerRole::Admin.can_invite());
        assert!(!PlannerRole::Member.can_invite());
    }

    #[test]
    fn test_planner_role_can_delete_transactions() {
        assert!(PlannerRole::Owner.can_delete_transactions());
        assert!(!PlannerRole::Admin.can_delete_transactions());
        assert!(!PlannerRole::Member.can_delete_transactions());
    }

    #[test]
    fn test_planner_role_default_permissions() {
        let owner_perms = PlannerRole::Owner.default_permissions();
        assert!(owner_perms.can_create_transactions);
        assert!(owner_perms.can_delete_transactions);
        assert!(owner_perms.can_invite_members);

        let member_perms = PlannerRole::Member.default_permissions();
        assert!(member_perms.can_create_transactions);
        assert!(!member_perms.can_delete_transactions);
        assert!(!member_perms.can_invite_members);
    }

    #[test]
    fn test_planner_role_from_str() {
        assert_eq!(PlannerRole::from_str("owner").unwrap(), PlannerRole::Owner);
        assert_eq!(PlannerRole::from_str("OWNER").unwrap(), PlannerRole::Owner);
        assert_eq!(PlannerRole::from_str("admin").unwrap(), PlannerRole::Admin);
        assert_eq!(
            PlannerRole::from_str("member").unwrap(),
            PlannerRole::Member
        );
        assert!(PlannerRole::from_str("invalid").is_err());
    }

    #[test]
    fn test_planner_member_creation() {
        let member = PlannerMember::new(1, 2, PlannerRole::Member, Some(1));
        assert_eq!(member.planner_id, 1);
        assert_eq!(member.member_id, 2);
        assert_eq!(member.role, PlannerRole::Member);
        assert!(!member.is_active);
        assert_eq!(member.invited_by_member_id, Some(1));
    }

    #[test]
    fn test_planner_member_owner_creation() {
        let owner = PlannerMember::new_owner(1, 1);
        assert_eq!(owner.role, PlannerRole::Owner);
        assert!(owner.is_active);
        assert!(owner.accepted_at.is_some());
        assert_eq!(owner.accepted_by_member_id, Some(1));
    }

    #[test]
    fn test_planner_member_activation() {
        let mut member = PlannerMember::new(1, 2, PlannerRole::Member, Some(1));
        assert!(!member.is_active);

        member.activate(2);
        assert!(member.is_active);
        assert!(member.accepted_at.is_some());
        assert_eq!(member.accepted_by_member_id, Some(2));
    }

    #[test]
    fn test_planner_member_permissions() {
        let owner = PlannerMember::new_owner(1, 1);
        assert!(owner.has_permission("create_transactions"));
        assert!(owner.has_permission("delete_transactions"));
        assert!(owner.has_permission("invite_members"));

        let member = PlannerMember::new(1, 2, PlannerRole::Member, Some(1));
        assert!(member.has_permission("create_transactions"));
        assert!(!member.has_permission("delete_transactions"));
        assert!(!member.has_permission("invite_members"));
    }

    #[test]
    fn test_planner_member_is_owner() {
        let owner = PlannerMember::new_owner(1, 1);
        assert!(owner.is_owner());

        let member = PlannerMember::new(1, 2, PlannerRole::Member, Some(1));
        assert!(!member.is_owner());
    }
}
