use std::path::{Path, PathBuf};

// Re-export modules for testing and internal use
pub mod commands;
pub mod engine;
pub mod mocks;
pub mod models;
pub mod repositories;

use repositories::Database;
use tauri::Manager;

/// Shared application state
pub struct AppState {
    pub db: std::sync::Mutex<Database>,
    pub catalog_db: std::sync::Mutex<Database>,
    pub current_planner_path: std::sync::Mutex<Option<PathBuf>>,
}

fn get_continha_dir() -> Result<PathBuf, Box<dyn std::error::Error>> {
    let docs = dirs::document_dir()
        .ok_or("Could not find Documents directory")?;
    Ok(docs.join("Continha"))
}

fn get_catalog_path() -> Result<PathBuf, Box<dyn std::error::Error>> {
    Ok(get_continha_dir()?.join("catalog.db"))
}

impl AppState {
    /// Creates a new app state with a database connection
    pub fn new(db_path: &Path) -> Result<Self, Box<dyn std::error::Error>> {
        let mut db = Database::new();
        db.connect(db_path)?;
        db.run_migrations()?;

        let mut catalog_db = Database::new();
        let catalog_path = get_catalog_path()?;
        catalog_db.connect(&catalog_path)?;
        catalog_db.run_migrations()?;

        Ok(Self {
            db: std::sync::Mutex::new(db),
            catalog_db: std::sync::Mutex::new(catalog_db),
            current_planner_path: std::sync::Mutex::new(Some(db_path.to_path_buf())),
        })
    }

    /// Creates a new app state for testing (in-memory database)
    #[cfg(test)]
    pub fn new_in_memory() -> Result<Self, Box<dyn std::error::Error>> {
        let mut db = Database::new();
        db.connect_in_memory()?;
        db.run_migrations()?;

        let mut catalog_db = Database::new();
        catalog_db.connect_in_memory()?;
        catalog_db.run_migrations()?;

        Ok(Self {
            db: std::sync::Mutex::new(db),
            catalog_db: std::sync::Mutex::new(catalog_db),
            current_planner_path: std::sync::Mutex::new(None),
        })
    }

  /// Reloads the database connection with a new path
  /// This is used when switching between planners
  pub fn reload_db(&self, db_path: &Path) -> Result<(), String> {
    let mut db = self.db.lock().map_err(|_| "Failed to acquire database lock".to_string())?;
    db.connect(db_path).map_err(|e| format!("Failed to connect to database: {}", e))?;
    db.run_migrations().map_err(|e| format!("Failed to run migrations: {}", e))?;
    drop(db);

    let mut current = self.current_planner_path.lock().map_err(|_| "Failed to acquire lock".to_string())?;
    *current = Some(db_path.to_path_buf());

    Ok(())
  }
}

/// Initializes the app state with a catalog database
/// The planner database will be loaded when a planner is selected
fn init_app_state(app_handle: &tauri::AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    println!("Initializing app state...");

    let continha_dir = get_continha_dir()?;
    std::fs::create_dir_all(&continha_dir)?;

    let catalog_path = get_catalog_path()?;
    println!("Catalog database: {:?}", catalog_path);

    let mut catalog_db = Database::new();
    catalog_db.connect(&catalog_path)?;
    catalog_db.run_migrations()?;

    // Create empty planner database (not connected)
    let planner_db = Database::new();
    let state = AppState {
        db: std::sync::Mutex::new(planner_db),
        catalog_db: std::sync::Mutex::new(catalog_db),
        current_planner_path: std::sync::Mutex::new(None),
    };
    
    app_handle.manage(state);
    
    println!("App state initialized. Catalog database ready.");
    
    Ok(())
}

/// Loads mock data for testing into a specific planner
/// This should be called after a planner is created
#[cfg(debug_assertions)]
pub fn load_mock_data_into_planner(db: &mut repositories::Database) -> Result<(), Box<dyn std::error::Error>> {
  use repositories::{MemberRepository, TransactionRepository};
  use models::{TransactionType, TransactionStatus, Transaction, Member};
  use mocks::transactions::{get_mock_members, get_mock_transactions};
  use chrono::NaiveDate;

  println!("Loading mock data into planner...");

  // Check if we already have members
  {
    let member_repo = MemberRepository::new(db);
    let existing_members = member_repo.find_all()?;
    if !existing_members.is_empty() {
      println!("Mock data already loaded, skipping...");
      return Ok(());
    }
  }

  // Create members
  let mock_members = get_mock_members();
  for member_req in &mock_members {
    let member = if let Some(email) = member_req.email {
      Member::with_email(member_req.name, email)
    } else {
      Member::new(member_req.name)
    };
    let mut member_repo = MemberRepository::new(db);
    let member_id = member_repo.create(&member)?;
    println!("Created mock member: {} (ID: {})", member_req.name, member_id);
  }

  // Reload to get the IDs
  let members = {
    let member_repo = MemberRepository::new(db);
    member_repo.find_all()?
  };

  // Create transactions
  let mock_transactions = get_mock_transactions();
  for tx_req in &mock_transactions {
    // Adjust payer_id to use the first member
    let payer_id = members.first().map(|m| m.id).unwrap_or(1);
    let payee_id = tx_req.payee_id.map(|_| {
      members.get(1).map(|m| m.id).unwrap_or(1)
    });

    // Parse transaction type
    let tx_type = match tx_req.transaction_type {
      "income" => TransactionType::Income,
      "transfer" => TransactionType::Transfer,
      _ => TransactionType::Expense,
    };

    // Parse transaction date
    let tx_date = NaiveDate::parse_from_str(tx_req.transaction_date, "%Y-%m-%d")
      .unwrap_or_else(|_| chrono::Local::now().naive_local().date());

    // Parse status
    let _status = tx_req.status.map_or(TransactionStatus::Confirmed, |s| match s {
      "pending" => TransactionStatus::Pending,
      "cancelled" => TransactionStatus::Cancelled,
      _ => TransactionStatus::Confirmed,
    });

    // Create transaction using the constructor
    let transaction = match tx_type {
      TransactionType::Income => Transaction::income(
        tx_req.description,
        tx_req.amount_cents,
        payer_id,
        tx_date,
        None
      ),
      TransactionType::Transfer => Transaction::transfer(
        tx_req.description,
        tx_req.amount_cents,
        payer_id,
        payee_id.unwrap_or(1),
        tx_date,
        None
      ),
      _ => Transaction::expense(
        tx_req.description,
        tx_req.amount_cents,
        payer_id,
        tx_date,
        None
      ),
    };

    let mut tx_repo = TransactionRepository::new(db);
    let tx_id = tx_repo.create(&transaction)?;

    println!(
      "Created mock transaction: {} (ID: {})",
      tx_req.description, tx_id
    );
  }

  println!("Mock data loaded successfully!");
  println!(" - {} members created", mock_members.len());
  println!(" - {} transactions created", mock_transactions.len());

  Ok(())
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

/// Checks if database is connected, returns error if not
#[allow(dead_code)]
fn check_db_connected(db: &repositories::Database) -> Result<(), commands::member_cmds::CommandError> {
    if !db.is_connected() {
        return Err(commands::member_cmds::CommandError {
            message: "No database loaded. Please select a planner first.".to_string(),
            code: "NO_DATABASE".to_string(),
        });
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
    .setup(|app| {
        // Initialize app state without database
        // Database will be loaded when a planner is selected
        init_app_state(app.app_handle())?;
        Ok(())
    })
.invoke_handler(tauri::generate_handler![
            greet,
            // Planner commands
            commands::create_planner,
            commands::load_planner_db,
            commands::list_planners,
            commands::delete_planner,
            commands::restore_planner,
            commands::hard_delete_planner,
            commands::update_planner_metadata,
            // Planner member commands (ADR-008)
            commands::get_planner_members,
            commands::get_active_planner_members,
            commands::invite_member,
            commands::accept_invitation,
            commands::revoke_invitation,
            commands::remove_member_from_planner,
            commands::update_member_role,
            commands::has_permission,
            commands::is_planner_owner,
            commands::get_pending_invitations,
            commands::get_sent_invitations,
            commands::reset_all_data,
            // Notification commands
            commands::get_notifications,
            commands::mark_notification_read,
            commands::reject_invitation,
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
