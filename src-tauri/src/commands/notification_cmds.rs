use tauri::State;

use crate::commands::member_cmds::CommandError;
use crate::models::{Notification, MemberId};
use crate::repositories::{InvitationRepository, NotificationRepository};
use crate::AppState;

/// Gets all notifications for a member from the catalog database
#[tauri::command]
pub fn get_notifications(
    state: State<'_, AppState>,
    member_id: MemberId,
) -> Result<Vec<Notification>, CommandError> {
    let mut catalog = state.catalog_db.lock()?;
    let repo = NotificationRepository::new(&mut catalog);
    let notifications = repo.find_by_recipient(member_id)?;
    Ok(notifications)
}

/// Marks a notification as read
#[tauri::command]
pub fn mark_notification_read(
    state: State<'_, AppState>,
    notification_id: crate::models::NotificationId,
) -> Result<(), CommandError> {
    let mut catalog = state.catalog_db.lock()?;
    let mut repo = NotificationRepository::new(&mut catalog);
    repo.mark_read(notification_id)?;
    Ok(())
}

/// Rejects an invitation: cancels the invitation in the planner DB and removes the notification
#[tauri::command]
pub fn reject_invitation(
    state: State<'_, AppState>,
    token: String,
    planner_db_path: String,
) -> Result<(), CommandError> {
    let db_path = std::path::PathBuf::from(&planner_db_path);

    // Save and restore current planner
    let previous_planner = {
        let guard = state.current_planner_path.lock()?;
        guard.clone()
    };

    // Load the planner to access the invitation
    state.reload_db(&db_path)?;

    // Find and cancel the invitation
    {
        let mut db = state.db.lock()?;
        let mut invitation_repo = InvitationRepository::new(&mut db);
        if let Some(inv) = invitation_repo.find_by_token(&token)? {
            invitation_repo.cancel(inv.id)?;
        }
    }

    // Delete the notification from catalog
    {
        let mut catalog = state.catalog_db.lock()?;
        let mut notif_repo = NotificationRepository::new(&mut catalog);
        notif_repo.delete_by_token(&token)?;
    }

    // Restore previous planner
    if let Some(prev) = previous_planner {
        state.reload_db(&prev)?;
    }

    Ok(())
}
