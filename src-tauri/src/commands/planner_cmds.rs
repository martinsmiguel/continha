use chrono::Utc;
use std::fs;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

use crate::commands::member_cmds::CommandError;
use crate::models::{Member, MemberId};
use crate::models::planner_member::{PlannerMember, PlannerMemberId, PlannerRole};
use crate::models::invitation::{Invitation, InvitationId};
use crate::repositories::{Database, MemberRepository, PlannerMemberRepository, InvitationRepository};
use crate::AppState;

/// Planner metadata stored in .planner file
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlannerMetadata {
    pub version: String,
    pub name: String,
    pub id: String,
    pub created_at: String,
    pub updated_at: String,
    pub avatar_id: String,
    pub member_count: i64,
    pub transaction_count: i64,
    pub total_balance_cents: i64,
    pub currency: String,
}

/// Request to create a new planner
#[derive(Debug, Clone, Deserialize)]
pub struct CreatePlannerRequest {
    pub name: String,
    pub avatar_id: String,
    pub avatar_name: String,
    pub avatar_email: Option<String>,
}

/// Response containing planner data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlannerInfo {
    pub metadata: PlannerMetadata,
    pub db_path: String,
}

/// Request to load a planner database
#[derive(Debug, Clone, Deserialize)]
pub struct LoadPlannerRequest {
    pub planner_path: String,
}

/// Gets the base directory for Continha documents
fn get_documents_dir() -> Result<PathBuf, CommandError> {
    dirs::document_dir()
        .ok_or_else(|| CommandError {
            message: "Could not find Documents directory".to_string(),
            code: "NO_DOCS_DIR".to_string(),
        })
        .map(|dir| dir.join("Continha"))
}

/// Gets the planners directory
fn get_planners_dir() -> Result<PathBuf, CommandError> {
    get_documents_dir().map(|dir| dir.join("planners"))
}

/// Gets the trash directory
fn get_trash_dir() -> Result<PathBuf, CommandError> {
    get_documents_dir().map(|dir| dir.join("trash"))
}

/// Sanitizes a file name to be safe for the filesystem
fn sanitize_filename(name: &str) -> String {
    name.to_lowercase()
        .replace(' ', "_")
        .replace(|c: char| !c.is_alphanumeric() && c != '_', "")
}

/// Creates a new planner with its own .db file
#[tauri::command]
pub async fn create_planner(
    state: State<'_, AppState>,
    request: CreatePlannerRequest,
) -> Result<PlannerInfo, CommandError> {
    let planners_dir = get_planners_dir()?;
    
    // Create directories if they don't exist
    fs::create_dir_all(&planners_dir).map_err(|e| CommandError {
        message: format!("Failed to create planners directory: {}", e),
        code: "CREATE_DIR_ERROR".to_string(),
    })?;
    
    // Generate unique filename
    let base_name = sanitize_filename(&request.name);
    let mut file_name = base_name.clone();
    let mut counter = 1;
    
    while planners_dir.join(format!("{}.db", file_name)).exists() {
        file_name = format!("{}_{}", base_name, counter);
        counter += 1;
    }
    
    let db_path = planners_dir.join(format!("{}.db", file_name));
    let planner_path = planners_dir.join(format!("{}.planner", file_name));
    
    let planner_id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    
    // Create metadata
    let metadata = PlannerMetadata {
        version: "1.0.0".to_string(),
        name: request.name.clone(),
        id: planner_id.clone(),
        created_at: now.clone(),
        updated_at: now.clone(),
        avatar_id: request.avatar_id.clone(),
        member_count: 1,
        transaction_count: 0,
        total_balance_cents: 0,
        currency: "BRL".to_string(),
    };
    
    // Create database file with schema
    {
        let mut db = Database::new();
        db.connect(&db_path).map_err(|e| CommandError {
            message: format!("Failed to create database: {}", e),
            code: "DB_CREATE_ERROR".to_string(),
        })?;
        
    // Create initial member from avatar
    let mut member_repo = MemberRepository::new(&mut db);
    let member = if let Some(ref email) = request.avatar_email {
      Member::with_email(&request.avatar_name, email)
    } else {
      Member::new(&request.avatar_name)
    };
    let member_id = member_repo.create(&member)
      .map_err(|e| CommandError {
        message: format!("Failed to create initial member: {}", e),
        code: "MEMBER_CREATE_ERROR".to_string(),
      })?;

    println!("Created planner '{}' with initial member '{}' (ID: {})",
      request.name, request.avatar_name, member_id);
    }
    
    // Write metadata file
    let metadata_json = serde_json::to_string_pretty(&metadata).map_err(|e| CommandError {
        message: format!("Failed to serialize metadata: {}", e),
        code: "SERIALIZE_ERROR".to_string(),
    })?;
    
    fs::write(&planner_path, metadata_json).map_err(|e| CommandError {
        message: format!("Failed to write metadata file: {}", e),
        code: "WRITE_ERROR".to_string(),
    })?;
    
    // Load the new database into the app state
    state.reload_db(&db_path).map_err(|e| CommandError {
      message: format!("Failed to reload database: {}", e),
      code: "DB_RELOAD_ERROR".to_string(),
    })?;
    
    Ok(PlannerInfo {
        metadata,
        db_path: db_path.to_string_lossy().to_string(),
    })
}

/// Loads a planner database into the app state
#[tauri::command]
pub async fn load_planner_db(
    state: State<'_, AppState>,
    request: LoadPlannerRequest,
) -> Result<(), CommandError> {
    let db_path = PathBuf::from(&request.planner_path);
    
    if !db_path.exists() {
        return Err(CommandError {
            message: format!("Planner database not found: {}", request.planner_path),
            code: "PLANNER_NOT_FOUND".to_string(),
        });
    }
    
    state.reload_db(&db_path).map_err(|e| CommandError {
    message: format!("Failed to reload database: {}", e),
    code: "DB_RELOAD_ERROR".to_string(),
  })?;
    
    println!("Loaded planner database: {}", request.planner_path);
    
    Ok(())
}

/// Lists all available planners
#[tauri::command]
pub async fn list_planners(
    avatar_id: Option<String>,
) -> Result<Vec<PlannerInfo>, CommandError> {
    let planners_dir = get_planners_dir()?;
    
    if !planners_dir.exists() {
        return Ok(vec![]);
    }
    
    let mut planners = Vec::new();
    
    for entry in fs::read_dir(&planners_dir).map_err(|e| CommandError {
        message: format!("Failed to read planners directory: {}", e),
        code: "READ_DIR_ERROR".to_string(),
    })? {
        let entry = entry.map_err(|e| CommandError {
            message: format!("Failed to read directory entry: {}", e),
            code: "READ_ENTRY_ERROR".to_string(),
        })?;
        
        let path = entry.path();
        
        if path.extension().and_then(|s| s.to_str()) == Some("planner") {
            let content = fs::read_to_string(&path).map_err(|e| CommandError {
                message: format!("Failed to read planner file: {}", e),
                code: "READ_FILE_ERROR".to_string(),
            })?;
            
            let metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
                message: format!("Failed to parse planner metadata: {}", e),
                code: "PARSE_ERROR".to_string(),
            })?;
            
            // Filter by avatar_id if provided
            if let Some(ref id) = avatar_id {
                if metadata.avatar_id != *id {
                    continue;
                }
            }
            
            // Get the corresponding .db file
            let db_path = path.with_extension("db");
            
            planners.push(PlannerInfo {
                metadata,
                db_path: db_path.to_string_lossy().to_string(),
            });
        }
    }
    
    // Sort by updated_at (most recent first)
    planners.sort_by(|a, b| b.metadata.updated_at.cmp(&a.metadata.updated_at));
    
    Ok(planners)
}

/// Soft deletes a planner by moving it to trash
#[tauri::command]
pub async fn delete_planner(
    planner_name: String,
) -> Result<(), CommandError> {
    let planners_dir = get_planners_dir()?;
    let trash_dir = get_trash_dir()?;
    
    fs::create_dir_all(&trash_dir).map_err(|e| CommandError {
        message: format!("Failed to create trash directory: {}", e),
        code: "CREATE_TRASH_ERROR".to_string(),
    })?;
    
    let base_name = sanitize_filename(&planner_name);
    let planner_path = planners_dir.join(format!("{}.planner", base_name));
    let db_path = planners_dir.join(format!("{}.db", base_name));
    
    if !planner_path.exists() {
        return Err(CommandError {
            message: format!("Planner not found: {}", planner_name),
            code: "PLANNER_NOT_FOUND".to_string(),
        });
    }
    
    // Generate unique name in trash
    let timestamp = Utc::now().timestamp();
    let trash_name = format!("{}_{}", base_name, timestamp);
    
    // Move files to trash
    let trash_planner = trash_dir.join(format!("{}.planner", trash_name));
    let trash_db = trash_dir.join(format!("{}.db", trash_name));
    
    fs::rename(&planner_path, &trash_planner).map_err(|e| CommandError {
        message: format!("Failed to move planner to trash: {}", e),
        code: "MOVE_ERROR".to_string(),
    })?;
    
    if db_path.exists() {
        fs::rename(&db_path, &trash_db).map_err(|e| CommandError {
            message: format!("Failed to move database to trash: {}", e),
            code: "MOVE_ERROR".to_string(),
        })?;
    }
    
    // Write deletion metadata
    let deleted_meta = serde_json::json!({
        "original_name": planner_name,
        "deleted_at": Utc::now().to_rfc3339(),
    });
    
    let meta_path = trash_dir.join(format!("{}_deleted_at.json", trash_name));
    fs::write(&meta_path, deleted_meta.to_string()).map_err(|e| CommandError {
        message: format!("Failed to write deletion metadata: {}", e),
        code: "WRITE_ERROR".to_string(),
    })?;
    
    println!("Moved planner '{}' to trash", planner_name);
    
    Ok(())
}

/// Restores a planner from trash
#[tauri::command]
pub async fn restore_planner(
    planner_name: String,
) -> Result<(), CommandError> {
    let planners_dir = get_planners_dir()?;
    let trash_dir = get_trash_dir()?;
    
    // Find the planner in trash (with timestamp suffix)
    let base_name = sanitize_filename(&planner_name);
    
    let mut found = None;
    for entry in fs::read_dir(&trash_dir).map_err(|e| CommandError {
        message: format!("Failed to read trash directory: {}", e),
        code: "READ_TRASH_ERROR".to_string(),
    })? {
        let entry = entry.map_err(|e| CommandError {
            message: format!("Failed to read trash entry: {}", e),
            code: "READ_ENTRY_ERROR".to_string(),
        })?;
        
        let path = entry.path();
        if let Some(name) = path.file_stem().and_then(|s| s.to_str()) {
            if name.starts_with(&base_name) {
                found = Some(name.to_string());
                break;
            }
        }
    }
    
    let trash_name = found.ok_or_else(|| CommandError {
        message: format!("Planner not found in trash: {}", planner_name),
        code: "NOT_IN_TRASH".to_string(),
    })?;
    
    // Move files back to planners
    let trash_planner = trash_dir.join(format!("{}.planner", trash_name));
    let trash_db = trash_dir.join(format!("{}.db", trash_name));
    let trash_meta = trash_dir.join(format!("{}_deleted_at.json", trash_name));
    
    let planner_path = planners_dir.join(format!("{}.planner", base_name));
    let db_path = planners_dir.join(format!("{}.db", base_name));
    
    fs::create_dir_all(&planners_dir).map_err(|e| CommandError {
        message: format!("Failed to create planners directory: {}", e),
        code: "CREATE_DIR_ERROR".to_string(),
    })?;
    
    fs::rename(&trash_planner, &planner_path).map_err(|e| CommandError {
        message: format!("Failed to restore planner: {}", e),
        code: "RESTORE_ERROR".to_string(),
    })?;
    
    if trash_db.exists() {
        fs::rename(&trash_db, &db_path).map_err(|e| CommandError {
            message: format!("Failed to restore database: {}", e),
            code: "RESTORE_ERROR".to_string(),
        })?;
    }
    
    // Remove metadata file
    if trash_meta.exists() {
        fs::remove_file(&trash_meta).ok();
    }
    
    println!("Restored planner '{}' from trash", planner_name);
    
    Ok(())
}

/// Permanently deletes a planner
#[tauri::command]
pub async fn hard_delete_planner(
    planner_name: String,
) -> Result<(), CommandError> {
    let trash_dir = get_trash_dir()?;
    let base_name = sanitize_filename(&planner_name);
    
    // Find and delete all related files in trash
    for entry in fs::read_dir(&trash_dir).map_err(|e| CommandError {
        message: format!("Failed to read trash directory: {}", e),
        code: "READ_TRASH_ERROR".to_string(),
    })? {
        let entry = entry.map_err(|e| CommandError {
            message: format!("Failed to read trash entry: {}", e),
            code: "READ_ENTRY_ERROR".to_string(),
        })?;
        
        let path = entry.path();
        if let Some(name) = path.file_stem().and_then(|s| s.to_str()) {
            if name.starts_with(&base_name) {
                fs::remove_file(&path).map_err(|e| CommandError {
                    message: format!("Failed to delete file: {}", e),
                    code: "DELETE_ERROR".to_string(),
                })?;
            }
        }
    }
    
    println!("Permanently deleted planner '{}'", planner_name);
    
    Ok(())
}

/// Updates planner metadata
#[tauri::command]
pub async fn update_planner_metadata(
    planner_path: String,
    member_count: Option<i64>,
    transaction_count: Option<i64>,
    total_balance_cents: Option<i64>,
) -> Result<(), CommandError> {
    let planner_file = PathBuf::from(&planner_path).with_extension("planner");
    
    if !planner_file.exists() {
        return Err(CommandError {
            message: format!("Planner file not found: {:?}", planner_file),
            code: "FILE_NOT_FOUND".to_string(),
        });
    }
    
    let content = fs::read_to_string(&planner_file).map_err(|e| CommandError {
        message: format!("Failed to read planner file: {}", e),
        code: "READ_ERROR".to_string(),
    })?;
    
    let mut metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
        message: format!("Failed to parse planner metadata: {}", e),
        code: "PARSE_ERROR".to_string(),
    })?;
    
    // Update fields
    metadata.updated_at = Utc::now().to_rfc3339();
    if let Some(count) = member_count {
        metadata.member_count = count;
    }
    if let Some(count) = transaction_count {
        metadata.transaction_count = count;
    }
    if let Some(balance) = total_balance_cents {
        metadata.total_balance_cents = balance;
    }
    
    // Write back
    let metadata_json = serde_json::to_string_pretty(&metadata).map_err(|e| CommandError {
        message: format!("Failed to serialize metadata: {}", e),
        code: "SERIALIZE_ERROR".to_string(),
    })?;
    
fs::write(&planner_file, metadata_json).map_err(|e| CommandError {
        message: format!("Failed to write metadata: {}", e),
        code: "WRITE_ERROR".to_string(),
    })?;

    Ok(())
}

/// Response containing planner member data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlannerMemberResponse {
    pub id: PlannerMemberId,
    pub planner_id: i64,
    pub member_id: MemberId,
    pub role: String,
    pub can_create_transactions: bool,
    pub can_edit_transactions: bool,
    pub can_delete_transactions: bool,
    pub can_view_financials: bool,
    pub can_invite_members: bool,
    pub is_active: bool,
    pub invited_by_member_id: Option<MemberId>,
    pub invited_at: String,
    pub accepted_at: Option<String>,
    pub accepted_by_member_id: Option<MemberId>,
}

impl From<PlannerMember> for PlannerMemberResponse {
    fn from(member: PlannerMember) -> Self {
        Self {
            id: member.id,
            planner_id: member.planner_id,
            member_id: member.member_id,
            role: member.role.to_string(),
            can_create_transactions: member.can_create_transactions,
            can_edit_transactions: member.can_edit_transactions,
            can_delete_transactions: member.can_delete_transactions,
            can_view_financials: member.can_view_financials,
            can_invite_members: member.can_invite_members,
            is_active: member.is_active,
            invited_by_member_id: member.invited_by_member_id,
            invited_at: member.invited_at.to_rfc3339(),
            accepted_at: member.accepted_at.map(|d| d.to_rfc3339()),
            accepted_by_member_id: member.accepted_by_member_id,
        }
    }
}

/// Request to invite a member to a planner
#[derive(Debug, Clone, Deserialize)]
pub struct InviteMemberRequest {
    pub planner_id: i64,
    pub recipient_member_id: Option<MemberId>,
    pub email: Option<String>,
    pub message: Option<String>,
    pub role: String,
}

/// Response containing invitation data
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InvitationResponse {
    pub id: InvitationId,
    pub planner_id: i64,
    pub sender_member_id: MemberId,
    pub recipient_member_id: Option<MemberId>,
    pub token: String,
    pub email: Option<String>,
    pub message: Option<String>,
    pub role: String,
    pub status: String,
    pub created_at: String,
    pub expires_at: String,
}

impl From<Invitation> for InvitationResponse {
    fn from(invitation: Invitation) -> Self {
        Self {
            id: invitation.id,
            planner_id: invitation.planner_id,
            sender_member_id: invitation.sender_member_id,
            recipient_member_id: invitation.recipient_member_id,
            token: invitation.token,
            email: invitation.email,
            message: invitation.message,
            role: invitation.role.to_string(),
            status: invitation.status.to_string(),
            created_at: invitation.created_at.to_rfc3339(),
            expires_at: invitation.expires_at.to_rfc3339(),
        }
    }
}

/// Gets all members of a planner
#[tauri::command]
pub fn get_planner_members(
    state: State<'_, AppState>,
    planner_id: i64,
) -> Result<Vec<PlannerMemberResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let repo = PlannerMemberRepository::new(&mut db);

    let members = repo.find_by_planner(planner_id)?;
    Ok(members.into_iter().map(PlannerMemberResponse::from).collect())
}

/// Gets all active members of a planner
#[tauri::command]
pub fn get_active_planner_members(
    state: State<'_, AppState>,
    planner_id: i64,
) -> Result<Vec<PlannerMemberResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let repo = PlannerMemberRepository::new(&mut db);

    let members = repo.find_active_for_planner(planner_id)?;
    Ok(members.into_iter().map(PlannerMemberResponse::from).collect())
}

/// Invites a member to join a planner
#[tauri::command]
pub fn invite_member(
    state: State<'_, AppState>,
    sender_member_id: MemberId,
    request: InviteMemberRequest,
) -> Result<InvitationResponse, CommandError> {
    let mut db = state.db.lock()?;

    // Check if sender has permission to invite
    let can_invite = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.has_permission(request.planner_id, sender_member_id, "invite_members")?
    };

    if !can_invite {
        return Err(CommandError {
            message: "You don't have permission to invite members".to_string(),
            code: "PERMISSION_DENIED".to_string(),
        });
    }

    // Parse role
    let role = match request.role.as_str() {
        "owner" => PlannerRole::Owner,
        "admin" => PlannerRole::Admin,
        _ => PlannerRole::Member,
    };

    // Cannot invite as owner
    if role == PlannerRole::Owner {
        return Err(CommandError {
            message: "Cannot invite members as owner".to_string(),
            code: "INVALID_ROLE".to_string(),
        });
    }

    // Create invitation
    let invitation = Invitation::new(
        request.planner_id,
        sender_member_id,
        request.recipient_member_id,
        request.email,
        request.message,
        role,
    );

    let id = {
        let mut invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.create(&invitation).map_err(|e| CommandError {
            message: format!("Failed to create invitation: {}", e),
            code: "INVITATION_CREATE_ERROR".to_string(),
        })?
    };

    let mut created_invitation = invitation;
    created_invitation.id = id;

    Ok(InvitationResponse::from(created_invitation))
}

/// Accepts an invitation to join a planner
#[tauri::command]
pub fn accept_invitation(
    state: State<'_, AppState>,
    token: String,
    accepting_member_id: MemberId,
) -> Result<PlannerMemberResponse, CommandError> {
    let mut db = state.db.lock()?;

    // Find the invitation
    let invitation = {
        let invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.find_by_token(&token)?.ok_or_else(|| CommandError {
            message: "Invitation not found".to_string(),
            code: "INVITATION_NOT_FOUND".to_string(),
        })?
    };

    // Check if invitation is still valid
    if !invitation.is_valid() {
        return Err(CommandError {
            message: "Invitation has expired or is no longer valid".to_string(),
            code: "INVITATION_INVALID".to_string(),
        });
    }

    // Create planner member
    let planner_member = PlannerMember::new(
        invitation.planner_id,
        accepting_member_id,
        invitation.role.clone(),
        Some(invitation.sender_member_id),
    );

    let invitation_id = invitation.id;
    let planner_id = invitation.planner_id;

    // Check if member already has a relationship
    let membership_id = {
        let mut member_repo = PlannerMemberRepository::new(&mut db);
        if let Some(existing) = member_repo.find_by_planner_and_member(planner_id, accepting_member_id)? {
            if existing.is_active {
                return Err(CommandError {
                    message: "You are already a member of this planner".to_string(),
                    code: "ALREADY_MEMBER".to_string(),
                });
            }
            // Reactivate existing membership
            member_repo.activate(existing.id, accepting_member_id)?;
            existing.id
        } else {
            // Create new membership
            let member_id = member_repo.create(&planner_member)?;
            member_repo.activate(member_id, accepting_member_id)?;
            member_id
        }
    };

    // Mark invitation as accepted
    {
        let mut invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.accept(invitation_id)?;
    }

    // Return the created member
    let created = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.find_by_id(membership_id)?
            .ok_or_else(|| CommandError {
                message: "Failed to retrieve created membership".to_string(),
                code: "MEMBERSHIP_CREATE_ERROR".to_string(),
            })?
    };

    Ok(PlannerMemberResponse::from(created))
}

/// Revokes an invitation
#[tauri::command]
pub fn revoke_invitation(
    state: State<'_, AppState>,
    revoking_member_id: MemberId,
    invitation_id: InvitationId,
) -> Result<(), CommandError> {
    let mut db = state.db.lock()?;

    // Find the invitation
    let invitation = {
        let invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.find_by_id(invitation_id)?.ok_or_else(|| CommandError {
            message: "Invitation not found".to_string(),
            code: "INVITATION_NOT_FOUND".to_string(),
        })?
    };

    // Check if user can revoke (must be sender or owner)
    if invitation.sender_member_id != revoking_member_id {
        let member_repo = PlannerMemberRepository::new(&mut db);
        let is_owner = member_repo.is_owner(invitation.planner_id, revoking_member_id)?;
        if !is_owner {
            return Err(CommandError {
                message: "You don't have permission to revoke this invitation".to_string(),
                code: "PERMISSION_DENIED".to_string(),
            });
        }
    }

    // Cancel the invitation
    let mut invitation_repo = InvitationRepository::new(&mut db);
    invitation_repo.cancel(invitation_id)?;

    Ok(())
}

/// Removes a member from a planner
#[tauri::command]
pub fn remove_member_from_planner(
    state: State<'_, AppState>,
    requesting_member_id: MemberId,
    planner_member_id: PlannerMemberId,
) -> Result<(), CommandError> {
    let mut db = state.db.lock()?;

    // Find the membership to remove
    let membership = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.find_by_id(planner_member_id)?.ok_or_else(|| CommandError {
            message: "Membership not found".to_string(),
            code: "MEMBERSHIP_NOT_FOUND".to_string(),
        })?
    };

    // Cannot remove owner
    if membership.role == PlannerRole::Owner {
        return Err(CommandError {
            message: "Cannot remove the owner of a planner".to_string(),
            code: "CANNOT_REMOVE_OWNER".to_string(),
        });
    }

    // Check permissions
    let can_manage = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.is_owner(membership.planner_id, requesting_member_id)?
    };
    
    if !can_manage {
        // Admins can remove members but not other admins
        let requester = {
            let member_repo = PlannerMemberRepository::new(&mut db);
            member_repo.find_by_planner_and_member(membership.planner_id, requesting_member_id)?
                .ok_or_else(|| CommandError {
                    message: "Requester is not a member of this planner".to_string(),
                    code: "NOT_A_MEMBER".to_string(),
                })?
        };

        if requester.role != PlannerRole::Admin || membership.role == PlannerRole::Admin {
            return Err(CommandError {
                message: "You don't have permission to remove this member".to_string(),
                code: "PERMISSION_DENIED".to_string(),
            });
        }
    }

    // Cannot remove self (must transfer ownership first)
    if membership.member_id == requesting_member_id {
        return Err(CommandError {
            message: "Cannot remove yourself. Transfer ownership first.".to_string(),
            code: "CANNOT_REMOVE_SELF".to_string(),
        });
    }

    // Deactivate the membership
    {
        let mut member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.deactivate(planner_member_id)?;
    }

    Ok(())
}

/// Checks if a member has a specific permission
#[tauri::command]
pub fn has_permission(
    state: State<'_, AppState>,
    planner_id: i64,
    member_id: MemberId,
    permission: String,
) -> Result<bool, CommandError> {
    let mut db = state.db.lock()?;
    let repo = PlannerMemberRepository::new(&mut db);

    let has = repo.has_permission(planner_id, member_id, &permission)?;
    Ok(has)
}

/// Checks if a member is the owner of a planner
#[tauri::command]
pub fn is_planner_owner(
    state: State<'_, AppState>,
    planner_id: i64,
    member_id: MemberId,
) -> Result<bool, CommandError> {
    let mut db = state.db.lock()?;
    let repo = PlannerMemberRepository::new(&mut db);

    let is_owner = repo.is_owner(planner_id, member_id)?;
    Ok(is_owner)
}

/// Updates a member's role in a planner
#[tauri::command]
pub fn update_member_role(
    state: State<'_, AppState>,
    requesting_member_id: MemberId,
    planner_member_id: PlannerMemberId,
    new_role: String,
) -> Result<(), CommandError> {
    let mut db = state.db.lock()?;

    // Find the membership to update
    let mut membership = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.find_by_id(planner_member_id)?.ok_or_else(|| CommandError {
            message: "Membership not found".to_string(),
            code: "MEMBERSHIP_NOT_FOUND".to_string(),
        })?
    };

    // Only owner can change roles
    let is_owner = {
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.is_owner(membership.planner_id, requesting_member_id)?
    };
    
    if !is_owner {
        return Err(CommandError {
            message: "Only the owner can change member roles".to_string(),
            code: "PERMISSION_DENIED".to_string(),
        });
    }

    // Cannot change owner's role
    if membership.role == PlannerRole::Owner {
        return Err(CommandError {
            message: "Cannot change the owner's role".to_string(),
            code: "CANNOT_CHANGE_OWNER".to_string(),
        });
    }

    // Parse and set new role
    let role = match new_role.as_str() {
        "admin" => PlannerRole::Admin,
        "member" => PlannerRole::Member,
        _ => {
            return Err(CommandError {
                message: "Invalid role".to_string(),
                code: "INVALID_ROLE".to_string(),
            });
        }
    };

    membership.set_role(role);
    
    {
        let mut member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.update(&membership)?;
    }

    Ok(())
}

/// Gets pending invitations for a planner
#[tauri::command]
pub fn get_pending_invitations(
    state: State<'_, AppState>,
    planner_id: i64,
) -> Result<Vec<InvitationResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let repo = InvitationRepository::new(&mut db);

    let invitations = repo.find_pending_for_planner(planner_id)?;
    Ok(invitations.into_iter().map(InvitationResponse::from).collect())
}

/// Gets invitations sent by a member
#[tauri::command]
pub fn get_sent_invitations(
    state: State<'_, AppState>,
    sender_member_id: MemberId,
) -> Result<Vec<InvitationResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let repo = InvitationRepository::new(&mut db);

    let invitations = repo.find_by_sender(sender_member_id)?;
    Ok(invitations.into_iter().map(InvitationResponse::from).collect())
}
