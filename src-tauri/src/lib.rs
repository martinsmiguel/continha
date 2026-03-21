use std::path::Path;

// Re-export modules for testing and internal use
pub mod commands;
pub mod engine;
pub mod models;
pub mod repositories;

use repositories::Database;
use tauri::Manager;

/// Shared application state
pub struct AppState {
    pub db: std::sync::Mutex<Database>,
}

impl AppState {
    /// Creates a new app state with a database connection
    pub fn new(db_path: &Path) -> Result<Self, Box<dyn std::error::Error>> {
        let mut db = Database::new();
        db.connect(db_path)?;
        db.run_migrations()?;

        Ok(Self {
            db: std::sync::Mutex::new(db),
        })
    }

    /// Creates a new app state for testing (in-memory database)
    #[cfg(test)]
    pub fn new_in_memory() -> Result<Self, Box<dyn std::error::Error>> {
        let mut db = Database::new();
        db.connect_in_memory()?;
        db.run_migrations()?;

        Ok(Self {
            db: std::sync::Mutex::new(db),
        })
    }
}

/// Initializes the database on app startup
fn init_database(app_handle: &tauri::AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    // Get app data directory
    let app_dir = app_handle.path().app_data_dir()?;
    std::fs::create_dir_all(&app_dir)?;

    let db_path = app_dir.join("continha.db");

    // Initialize app state
    let state = AppState::new(&db_path)?;
    app_handle.manage(state);

    Ok(())
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Initialize database on startup
            init_database(&app.app_handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            // Member commands
            commands::create_member,
            commands::get_member,
            commands::list_members,
            commands::list_active_members,
            commands::update_member,
            commands::deactivate_member,
            commands::delete_member,
            // Transaction commands
            commands::create_transaction,
            commands::get_transaction,
            commands::list_transactions,
            commands::list_transactions_by_member,
            commands::list_transactions_by_status,
            commands::list_transactions_by_date_range,
            commands::update_transaction,
            commands::delete_transaction,
            commands::confirm_transaction,
            commands::cancel_transaction,
            commands::get_global_liquidity,
            commands::get_member_liquidity,
            commands::check_insolvency,
            // Goal commands
            commands::create_goal,
            commands::get_goal,
            commands::list_goals,
            commands::list_goals_by_status,
            commands::update_goal,
            commands::delete_goal,
            commands::cancel_goal,
            commands::create_contribution,
            commands::list_contributions,
            commands::get_goal_progress,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_app_state_creation() {
        let state = AppState::new_in_memory();
        assert!(state.is_ok());
    }
}
