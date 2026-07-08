use std::collections::HashMap;
use chrono::Utc;
use std::fs;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

use crate::commands::member_cmds::CommandError;
use crate::models::{MemberId, Notification};
use crate::models::planner_member::{PlannerMember, PlannerMemberId, PlannerRole};
use crate::models::invitation::{Invitation, InvitationId};
use crate::repositories::{Database, MemberRepository, PlannerMemberRepository, InvitationRepository, NotificationRepository};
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
    #[serde(default)]
    pub member_ids: Vec<i64>,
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
    let avatar_member_id: i64 = request.avatar_id.parse().unwrap_or(0);
    
    // Create metadata with member_ids tracking catalog member IDs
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
        member_ids: vec![avatar_member_id],
    };
    
    // Create database file with schema
    {
        let mut db = Database::new();
        db.connect(&db_path).map_err(|e| CommandError {
            message: format!("Failed to create database: {}", e),
            code: "DB_CREATE_ERROR".to_string(),
        })?;
        db.run_migrations().map_err(|e| CommandError {
          message: format!("Failed to run migrations: {}", e),
          code: "MIGRATE_ERROR".to_string(),
        })?;

    // Create initial member from avatar using catalog ID
    let mut member_repo = MemberRepository::new(&mut db);
    let member = crate::models::Member {
      id: avatar_member_id,
      name: request.avatar_name.clone(),
      email: request.avatar_email.clone(),
      created_at: Utc::now(),
      is_active: true,
    };
    member_repo.create_with_id(&member).map_err(|e| CommandError {
      message: format!("Failed to create initial member: {}", e),
      code: "MEMBER_CREATE_ERROR".to_string(),
    })?;

    // Create planner_members entry for the owner (active, role=owner)
    {
      let pm_owner = crate::models::planner_member::PlannerMember::new_owner(1, avatar_member_id);
      let mut pm_repo = PlannerMemberRepository::new(&mut db);
      let pm_id = pm_repo.create(&pm_owner).map_err(|e| CommandError {
        message: format!("Failed to create owner membership: {}", e),
        code: "PM_CREATE_ERROR".to_string(),
      })?;
      // Activate the owner immediately
      pm_repo.activate(pm_id, avatar_member_id).map_err(|e| CommandError {
        message: format!("Failed to activate owner membership: {}", e),
        code: "PM_ACTIVATE_ERROR".to_string(),
      })?;
    }

    println!("Created planner '{}' with initial member '{}' (ID: {})",
      request.name, request.avatar_name, avatar_member_id);
    }
    
    // Load the new database into the app state BEFORE writing metadata
    // This ensures state.db is connected — if this fails, no .planner file exists
    state.reload_db(&db_path).map_err(|e| CommandError {
      message: format!("Failed to reload database: {}", e),
      code: "DB_RELOAD_ERROR".to_string(),
    })?;
    
    // Write metadata file only after state.db is confirmed connected
    // Prevents phantom planners that appear in list_planners but have no loaded DB
    let metadata_json = serde_json::to_string_pretty(&metadata).map_err(|e| CommandError {
        message: format!("Failed to serialize metadata: {}", e),
        code: "SERIALIZE_ERROR".to_string(),
    })?;
    
    fs::write(&planner_path, metadata_json).map_err(|e| CommandError {
        message: format!("Failed to write metadata file: {}", e),
        code: "WRITE_ERROR".to_string(),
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
    member_id: Option<i64>,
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

            // Filter by member_id: show planners where user is creator (avatar_id)
            // OR where user was added as a shared member (member_ids)
            if let Some(mid) = member_id {
                let mid_str = mid.to_string();
                if metadata.avatar_id != mid_str && !metadata.member_ids.contains(&mid) {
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

    // Find planner by reading metadata content (handles filename collisions)
    let (planner_path, db_path) = find_planner_files(&planners_dir, &planner_name)?;

    // Generate unique name in trash
    let timestamp = Utc::now().timestamp();
    let base_name = sanitize_filename(&planner_name);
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

/// Finds planner files by matching name in metadata content
/// Handles filename collisions where the actual file may have a counter suffix
fn find_planner_files(
    planners_dir: &std::path::Path,
    planner_name: &str,
) -> Result<(std::path::PathBuf, std::path::PathBuf), CommandError> {
    if !planners_dir.exists() {
        return Err(CommandError {
            message: format!("Planner not found: {}", planner_name),
            code: "PLANNER_NOT_FOUND".to_string(),
        });
    }

    for entry in fs::read_dir(planners_dir).map_err(|e| CommandError {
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

            if let Ok(metadata) = serde_json::from_str::<PlannerMetadata>(&content) {
                if metadata.name == planner_name {
                    let db_path = path.with_extension("db");
                    return Ok((path, db_path));
                }
            }
        }
    }

    Err(CommandError {
        message: format!("Planner not found: {}", planner_name),
        code: "PLANNER_NOT_FOUND".to_string(),
    })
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
    
    // Preserve member_ids (not modified by this command)
    let member_ids = metadata.member_ids.clone();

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

    // Restore member_ids (ensures we don't lose data if deserialize defaulted to [])
    metadata.member_ids = member_ids;
    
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
    pub name: Option<String>,
    pub email: Option<String>,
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
            name: None,
            email: None,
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

/// Builds a map of member_id → (name, email) from the planner DB's members table
fn resolve_member_names(
    db: &mut crate::repositories::Database,
) -> Result<HashMap<i64, (String, Option<String>)>, crate::repositories::DatabaseError> {
    let conn = db.connection()?;
    let mut stmt = conn.prepare("SELECT id, name, email FROM members")?;
    let map: HashMap<i64, (String, Option<String>)> = stmt
        .query_map([], |row| {
            let id: i64 = row.get(0)?;
            let name: String = row.get(1)?;
            let email: Option<String> = row.get(2)?;
            Ok((id, (name, email)))
        })?
        .filter_map(|r| r.ok())
        .collect();
    Ok(map)
}

/// Gets all members of a planner
#[tauri::command]
pub fn get_planner_members(
    state: State<'_, AppState>,
    planner_id: i64,
) -> Result<Vec<PlannerMemberResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let members = {
        let repo = PlannerMemberRepository::new(&mut db);
        repo.find_by_planner(planner_id)?
    };

    let member_map = resolve_member_names(&mut db)?;

    Ok(members
        .into_iter()
        .map(|m| {
            let (name, email) = member_map
                .get(&m.member_id)
                .cloned()
                .unwrap_or(("Desconhecido".to_string(), None));
            PlannerMemberResponse {
                name: Some(name),
                email,
                id: m.id,
                planner_id: m.planner_id,
                member_id: m.member_id,
                role: m.role.to_string(),
                can_create_transactions: m.can_create_transactions,
                can_edit_transactions: m.can_edit_transactions,
                can_delete_transactions: m.can_delete_transactions,
                can_view_financials: m.can_view_financials,
                can_invite_members: m.can_invite_members,
                is_active: m.is_active,
                invited_by_member_id: m.invited_by_member_id,
                invited_at: m.invited_at.to_rfc3339(),
                accepted_at: m.accepted_at.map(|d| d.to_rfc3339()),
                accepted_by_member_id: m.accepted_by_member_id,
            }
        })
        .collect())
}

/// Gets all active members of a planner
#[tauri::command]
pub fn get_active_planner_members(
    state: State<'_, AppState>,
    planner_id: i64,
) -> Result<Vec<PlannerMemberResponse>, CommandError> {
    let mut db = state.db.lock()?;
    let members = {
        let repo = PlannerMemberRepository::new(&mut db);
        repo.find_active_for_planner(planner_id)?
    };

    let member_map = resolve_member_names(&mut db)?;

    Ok(members
        .into_iter()
        .map(|m| {
            let (name, email) = member_map
                .get(&m.member_id)
                .cloned()
                .unwrap_or(("Desconhecido".to_string(), None));
            PlannerMemberResponse {
                name: Some(name),
                email,
                id: m.id,
                planner_id: m.planner_id,
                member_id: m.member_id,
                role: m.role.to_string(),
                can_create_transactions: m.can_create_transactions,
                can_edit_transactions: m.can_edit_transactions,
                can_delete_transactions: m.can_delete_transactions,
                can_view_financials: m.can_view_financials,
                can_invite_members: m.can_invite_members,
                is_active: m.is_active,
                invited_by_member_id: m.invited_by_member_id,
                invited_at: m.invited_at.to_rfc3339(),
                accepted_at: m.accepted_at.map(|d| d.to_rfc3339()),
                accepted_by_member_id: m.accepted_by_member_id,
            }
        })
        .collect())
}

/// Updates the planner metadata file with a new set of member_ids
fn update_metadata_member_ids(planner_db_path: &std::path::Path, new_member_ids: &[i64]) -> Result<(), CommandError> {
    let planner_file = planner_db_path.with_extension("planner");
    let content = fs::read_to_string(&planner_file).map_err(|e| CommandError {
        message: format!("Failed to read planner metadata: {}", e),
        code: "READ_ERROR".to_string(),
    })?;
    let mut metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
        message: format!("Failed to parse planner metadata: {}", e),
        code: "PARSE_ERROR".to_string(),
    })?;
    metadata.member_ids = new_member_ids.to_vec();
    metadata.member_count = new_member_ids.len() as i64;
    metadata.updated_at = Utc::now().to_rfc3339();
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

/// Invites a member to join a planner (notification-only: creates invitation + notification, no membership)
#[tauri::command]
pub fn invite_member(
    state: State<'_, AppState>,
    sender_member_id: MemberId,
    request: InviteMemberRequest,
) -> Result<InvitationResponse, CommandError> {
    let planner_db_path = {
        let guard = state.current_planner_path.lock()?;
        guard.clone().ok_or_else(|| CommandError {
            message: "No planner is currently loaded".to_string(),
            code: "NO_PLANNER_LOADED".to_string(),
        })?
    };

    let recipient_catalog_id = request.recipient_member_id.ok_or_else(|| CommandError {
        message: "Recipient member ID is required for local invites".to_string(),
        code: "MISSING_RECIPIENT".to_string(),
    })?;

    // Parse role
    let role = match request.role.as_str() {
        "owner" => PlannerRole::Owner,
        "admin" => PlannerRole::Admin,
        _ => PlannerRole::Member,
    };

    if role == PlannerRole::Owner {
        return Err(CommandError {
            message: "Cannot invite members as owner".to_string(),
            code: "INVALID_ROLE".to_string(),
        });
    }

    // Work on planner database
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

    // Fetch sender name from catalog and ensure sender exists in local planner
    let (sender_name, planner_name, recipient_name) = {
        let mut catalog = state.catalog_db.lock()?;
        let cat_repo = MemberRepository::new(&mut catalog);
        let sender = cat_repo.find_by_id(sender_member_id)?
            .ok_or_else(|| CommandError {
                message: "Sender not found in catalog".to_string(),
                code: "SENDER_NOT_FOUND".to_string(),
            })?;
        let recipient = cat_repo.find_by_id(recipient_catalog_id)?
            .ok_or_else(|| CommandError {
                message: "Recipient not found in catalog".to_string(),
                code: "RECIPIENT_NOT_FOUND".to_string(),
            })?;

        // Ensure sender exists as a local member in the planner DB via the already-locked planner connection
        let local_sender = crate::models::Member {
            id: sender_member_id,
            name: sender.name.clone(),
            email: sender.email.clone(),
            created_at: sender.created_at,
            is_active: true,
        };
        {
            let mut local_member_repo = MemberRepository::new(&mut db);
            let _ = local_member_repo.create_with_id(&local_sender);
        }

        // Read planner name from .planner metadata
        drop(catalog);
        let planner_file = planner_db_path.with_extension("planner");
        let content = fs::read_to_string(&planner_file).map_err(|e| CommandError {
            message: format!("Failed to read planner metadata: {}", e),
            code: "READ_ERROR".to_string(),
        })?;
        let metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
            message: format!("Failed to parse planner metadata: {}", e),
            code: "PARSE_ERROR".to_string(),
        })?;
        (sender.name.clone(), metadata.name, recipient.name.clone())
    };

    // Create invitation in planner database
    let invitation = Invitation::new(
        request.planner_id,
        sender_member_id,
        Some(recipient_catalog_id),
        request.email,
        request.message.clone(),
        role,
    );
    let invitation_token = invitation.token.clone();

    let id = {
        let mut invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.create(&invitation)?
    };

    let mut created_invitation = invitation;
    created_invitation.id = id;

    // Create notification in catalog database
    {
        let mut catalog = state.catalog_db.lock()?;
        let mut notif_repo = NotificationRepository::new(&mut catalog);
        let notification = Notification::new_invitation(
            recipient_catalog_id,
            planner_db_path.to_string_lossy().to_string(),
            planner_name.clone(),
            invitation_token,
            sender_name.clone(),
        );
        notif_repo.create(&notification)?;
    }

    println!("Invited member {} (ID: {}) to planner {} — notification sent", recipient_name, recipient_catalog_id, planner_db_path.display());

    Ok(InvitationResponse::from(created_invitation))
}

/// Accepts an invitation to join a planner
#[tauri::command]
pub fn accept_invitation(
    state: State<'_, AppState>,
    token: String,
    accepting_member_id: MemberId,
    planner_db_path: String,
) -> Result<PlannerMemberResponse, CommandError> {
    let db_path = std::path::PathBuf::from(&planner_db_path);

    // Save current planner path to restore later
    let previous_planner = {
        let guard = state.current_planner_path.lock()?;
        guard.clone()
    };

    // Load the planner database
    state.reload_db(&db_path)?;

    // Find the invitation in the now-loaded planner
    let (invitation, invitation_id) = {
        let mut db = state.db.lock()?;
        let invitation_repo = InvitationRepository::new(&mut db);
        let inv = invitation_repo.find_by_token(&token)?.ok_or_else(|| CommandError {
            message: "Invitation not found".to_string(),
            code: "INVITATION_NOT_FOUND".to_string(),
        })?;
        if !inv.is_valid() {
            return Err(CommandError {
                message: "Invitation has expired or is no longer valid".to_string(),
                code: "INVITATION_INVALID".to_string(),
            });
        }
        (inv.clone(), inv.id)
    };

    // Accept the invitation (mark as accepted)
    {
        let mut db = state.db.lock()?;
        let mut invitation_repo = InvitationRepository::new(&mut db);
        invitation_repo.accept(invitation_id)?;
    }

    // Update .planner metadata: ensure accepting_member_id is in member_ids
    {
        let planner_file = db_path.with_extension("planner");
        let content = fs::read_to_string(&planner_file).map_err(|e| CommandError {
            message: format!("Failed to read planner metadata: {}", e),
            code: "READ_ERROR".to_string(),
        })?;
        let metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
            message: format!("Failed to parse planner metadata: {}", e),
            code: "PARSE_ERROR".to_string(),
        })?;
        let mut new_ids = metadata.member_ids.clone();
        if !new_ids.contains(&accepting_member_id) {
            new_ids.push(accepting_member_id);
        }
        update_metadata_member_ids(&db_path, &new_ids)?;
    }

    // Delete the notification from catalog
    {
        let mut catalog = state.catalog_db.lock()?;
        let mut notif_repo = NotificationRepository::new(&mut catalog);
        notif_repo.delete_by_token(&token)?;
    }

    // Look up the planner membership
    let membership = {
        let mut db = state.db.lock()?;
        let member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.find_by_planner_and_member(invitation.planner_id, accepting_member_id)?
    };

    // Restore previous planner if any
    if let Some(prev) = previous_planner {
        state.reload_db(&prev)?;
    }

    match membership {
        Some(m) => Ok(PlannerMemberResponse::from(m)),
        None => {
            // No planner_members entry exists yet — create local member + membership
            let mut db = state.db.lock()?;

            // Fetch catalog profile and create local member
            let recipient_name = {
                let mut catalog = state.catalog_db.lock()?;
                let cat_repo = MemberRepository::new(&mut catalog);
                let cat_member = cat_repo.find_by_id(accepting_member_id)?
                    .ok_or_else(|| CommandError {
                        message: "Member not found in catalog".to_string(),
                        code: "MEMBER_NOT_FOUND".to_string(),
                    })?;
                let name = cat_member.name.clone();
                let local_member = crate::models::Member {
                    id: accepting_member_id,
                    name: cat_member.name.clone(),
                    email: cat_member.email.clone(),
                    created_at: cat_member.created_at,
                    is_active: true,
                };
                let mut member_repo = MemberRepository::new(&mut db);
                let _ = member_repo.create_with_id(&local_member);
                name
            };

            let mut pm_repo = PlannerMemberRepository::new(&mut db);
            let pm = PlannerMember::new(
                invitation.planner_id,
                accepting_member_id,
                invitation.role,
                Some(invitation.sender_member_id),
            );
            let pm_id = pm_repo.create(&pm)?;
            pm_repo.activate(pm_id, accepting_member_id)?;
            let created = pm_repo.find_by_id(pm_id)?.ok_or_else(|| CommandError {
                message: "Failed to retrieve created membership".to_string(),
                code: "MEMBERSHIP_CREATE_ERROR".to_string(),
            })?;

            println!("Member {} (ID: {}) accepted invitation to planner", recipient_name, accepting_member_id);

            Ok(PlannerMemberResponse::from(created))
        }
    }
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

    let removed_member_id = membership.member_id;

    // Deactivate the membership
    {
        let mut member_repo = PlannerMemberRepository::new(&mut db);
        member_repo.deactivate(planner_member_id)?;
    }

    // Update .planner metadata: remove member_id from member_ids
    let planner_db_path = {
        let guard = state.current_planner_path.lock()?;
        guard.clone().ok_or_else(|| CommandError {
            message: "No planner is currently loaded".to_string(),
            code: "NO_PLANNER_LOADED".to_string(),
        })?
    };

    drop(db);
    {
        let planner_file = planner_db_path.with_extension("planner");
        let content = fs::read_to_string(&planner_file).map_err(|e| CommandError {
            message: format!("Failed to read planner metadata: {}", e),
            code: "READ_ERROR".to_string(),
        })?;
        let metadata: PlannerMetadata = serde_json::from_str(&content).map_err(|e| CommandError {
            message: format!("Failed to parse planner metadata: {}", e),
            code: "PARSE_ERROR".to_string(),
        })?;
        let new_ids: Vec<i64> = metadata.member_ids.into_iter().filter(|id| *id != removed_member_id).collect();
        update_metadata_member_ids(&planner_db_path, &new_ids)?;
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

/// Resets all application data: deletes catalog.db, all planners, and trash.
/// The app will recreate fresh databases on next startup.
#[tauri::command]
pub fn reset_all_data(
) -> Result<(), CommandError> {
    let continha_dir = get_documents_dir().map_err(|e| CommandError {
        message: e.message,
        code: e.code,
    })?;

    // Delete catalog database
    let catalog_path = continha_dir.join("catalog.db");
    if catalog_path.exists() {
        fs::remove_file(&catalog_path).map_err(|e| CommandError {
            message: format!("Failed to remove catalog.db: {}", e),
            code: "REMOVE_ERROR".to_string(),
        })?;
    }

    // Delete all planners
    let planners_dir = continha_dir.join("planners");
    if planners_dir.exists() {
        fs::remove_dir_all(&planners_dir).map_err(|e| CommandError {
            message: format!("Failed to remove planners directory: {}", e),
            code: "REMOVE_ERROR".to_string(),
        })?;
    }

    // Delete all trash
    let trash_dir = continha_dir.join("trash");
    if trash_dir.exists() {
        fs::remove_dir_all(&trash_dir).map_err(|e| CommandError {
            message: format!("Failed to remove trash directory: {}", e),
            code: "REMOVE_ERROR".to_string(),
        })?;
    }

    println!("All application data has been reset. Catalog, planners, and trash deleted.");
    Ok(())
}
