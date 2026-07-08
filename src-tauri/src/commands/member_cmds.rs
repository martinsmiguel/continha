use crate::models::{Member, MemberId};
use crate::repositories::{Database, MemberRepository};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

/// Error response for commands
#[derive(Debug, Clone, Serialize)]
pub struct CommandError {
    pub message: String,
    pub code: String,
}

impl From<crate::repositories::DatabaseError> for CommandError {
    fn from(error: crate::repositories::DatabaseError) -> Self {
        Self {
            message: error.to_string(),
            code: "DATABASE_ERROR".to_string(),
        }
    }
}

impl From<std::sync::PoisonError<std::sync::MutexGuard<'_, Database>>> for CommandError {
    fn from(_: std::sync::PoisonError<std::sync::MutexGuard<'_, Database>>) -> Self {
        Self {
            message: "Failed to acquire database lock".to_string(),
            code: "LOCK_ERROR".to_string(),
        }
    }
}

impl From<std::sync::PoisonError<std::sync::MutexGuard<'_, Option<std::path::PathBuf>>>> for CommandError {
    fn from(_: std::sync::PoisonError<std::sync::MutexGuard<'_, Option<std::path::PathBuf>>>) -> Self {
        Self {
            message: "Failed to acquire state lock".to_string(),
            code: "LOCK_ERROR".to_string(),
        }
    }
}

impl From<String> for CommandError {
    fn from(error: String) -> Self {
        Self {
            message: error,
            code: "OPERATION_ERROR".to_string(),
        }
    }
}

/// Request to create a new member
#[derive(Debug, Clone, Deserialize)]
pub struct CreateMemberRequest {
    pub name: String,
    pub email: Option<String>,
}

/// Response containing member data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MemberResponse {
    pub id: MemberId,
    pub name: String,
    pub email: Option<String>,
    pub created_at: String,
    pub is_active: bool,
}

impl From<Member> for MemberResponse {
    fn from(member: Member) -> Self {
        Self {
            id: member.id,
            name: member.name,
            email: member.email,
            created_at: member.created_at.to_rfc3339(),
            is_active: member.is_active,
        }
    }
}

/// Creates a new member
#[tauri::command]
pub fn create_member(
    state: State<'_, AppState>,
    request: CreateMemberRequest,
) -> Result<MemberResponse, CommandError> {
    let mut db = state.catalog_db.lock()?;
    let mut repo = MemberRepository::new(&mut db);

    let member = if let Some(email) = &request.email {
        Member::with_email(&request.name, email)
    } else {
        Member::new(&request.name)
    };

    let id = repo.create(&member)?;
    let mut created_member = member;
    created_member.id = id;

    Ok(MemberResponse::from(created_member))
}

/// Gets a member by ID
#[tauri::command]
pub fn get_member(
    state: State<'_, AppState>,
    id: MemberId,
) -> Result<Option<MemberResponse>, CommandError> {
    let mut db = state.catalog_db.lock()?;
    let repo = MemberRepository::new(&mut db);

    let member = repo.find_by_id(id)?;
    Ok(member.map(MemberResponse::from))
}

/// Gets all members
#[tauri::command]
pub fn list_members(state: State<'_, AppState>) -> Result<Vec<MemberResponse>, CommandError> {
    let mut db = state.catalog_db.lock()?;
    let repo = MemberRepository::new(&mut db);

    let members = repo.find_all()?;
    Ok(members.into_iter().map(MemberResponse::from).collect())
}

/// Gets all active members
#[tauri::command]
pub fn list_active_members(
    state: State<'_, AppState>,
) -> Result<Vec<MemberResponse>, CommandError> {
    let mut db = state.catalog_db.lock()?;
    let repo = MemberRepository::new(&mut db);

    let members = repo.find_active()?;
    Ok(members.into_iter().map(MemberResponse::from).collect())
}

/// Updates a member
#[tauri::command]
pub fn update_member(
    state: State<'_, AppState>,
    member: MemberResponse,
) -> Result<(), CommandError> {
    let mut db = state.catalog_db.lock()?;
    let mut repo = MemberRepository::new(&mut db);

    let updated_member = Member {
        id: member.id,
        name: member.name,
        email: member.email,
        created_at: chrono::DateTime::parse_from_rfc3339(&member.created_at)
            .map(|dt| dt.with_timezone(&chrono::Utc))
            .unwrap_or_else(|_| chrono::Utc::now()),
        is_active: member.is_active,
    };

    repo.update(&updated_member)?;
    Ok(())
}

/// Deactivates a member (soft delete)
#[tauri::command]
pub fn deactivate_member(state: State<'_, AppState>, id: MemberId) -> Result<(), CommandError> {
    let mut db = state.catalog_db.lock()?;
    let mut repo = MemberRepository::new(&mut db);

    repo.deactivate(id)?;
    Ok(())
}

/// Deletes a member (hard delete)
#[tauri::command]
pub fn delete_member(state: State<'_, AppState>, id: MemberId) -> Result<(), CommandError> {
    let mut db = state.catalog_db.lock()?;
    let mut repo = MemberRepository::new(&mut db);

    repo.delete(id)?;
    Ok(())
}
