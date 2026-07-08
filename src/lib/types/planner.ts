/**
 * TypeScript types for the Tauri .planner file interface.
 * Mirrors the Rust structs in src-tauri/src/commands/planner_cmds.rs
 * 
 * @see docs/CONTRATO_PLANNER_INTERFACE.md
 */

// ─────────────────────────────────────────────────────────
// Core Types
// ─────────────────────────────────────────────────────────

/** Metadata stored inside the SQLite .planner file itself */
export interface PlannerMetadata {
  version: string;
  name: string;
  id: string;
  created_at: string;
  updated_at: string;
  avatar_id?: string;
  member_count: number;
  transaction_count: number;
  total_balance_cents: number;
  currency: string;
  member_ids?: number[];
}

/** Full planner information returned from the backend */
export interface PlannerInfo {
  metadata: PlannerMetadata;
  db_path: string;
}

// ─────────────────────────────────────────────────────────
// Requests
// ─────────────────────────────────────────────────────────

/** Request to create a new .planner file */
export interface CreatePlannerRequest {
  name: string;
  avatar_id?: string;
  avatar_name: string;
  avatar_email?: string | null;
}

/** Request to load an existing .planner file */
export interface LoadPlannerRequest {
  planner_path: string;
}

/** Request to export a .planner file */
export interface ExportPlannerRequest {
  planner_name: string;
  export_path?: string | null;
}

/** Request to import a .planner file */
export interface ImportPlannerRequest {
  source_path: string;
  rename_to?: string | null;
}

// ─────────────────────────────────────────────────────────
// Responses
// ─────────────────────────────────────────────────────────

/** Response from exporting a .planner file */
export interface ExportPlannerResponse {
  success: boolean;
  exported_path: string;
  message: string;
}

/** Response from importing a .planner file */
export interface ImportPlannerResponse {
  success: boolean;
  planner_name: string;
  planner_path: string;
  message: string;
}

// ─────────────────────────────────────────────────────────
// Constants (mirrors Rust constants)
// ─────────────────────────────────────────────────────────

/** SQLite application_id magic number ("CONT" = 0x434F4E54) */
export const CONTINHA_APP_ID = 0x434F4E54;

/** Minimum supported format version */
export const MIN_FORMAT_VERSION = "1.0.0";

// ─────────────────────────────────────────────────────────
// Error Types
// ─────────────────────────────────────────────────────────

/** Structure for errors returned from Rust commands */
export interface PlannerCommandError {
  message: string;
  code: string;
}

/** Expected error codes (mirrors Rust CommandError codes) */
export const PLANNER_ERROR_CODES = {
  NO_DATABASE: "Nenhum banco carregado",
  NOT_SQLITE: "Arquivo não é um SQLite válido",
  INVALID_APP_ID: "application_id incorreto",
  NO_METADATA: "Tabela de metadados ausente",
  FILE_NOT_FOUND: "Arquivo não encontrado",
  INVALID_PLANNER: "Arquivo .planner inválido",
  VACUUM_ERROR: "Falha na exportação (VACUUM INTO)",
  COPY_ERROR: "Falha ao copiar arquivo",
  OPEN_ERROR: "Falha ao abrir arquivo",
  SERIALIZE_ERROR: "Falha na serialização",
  WRITE_ERROR: "Falha ao escrever",
  READ_ERROR: "Falha ao ler",
  UPDATE_ERROR: "Falha ao atualizar",
  MIGRATION_ERROR: "Falha na migração de schema",
  RESTORE_ERROR: "Falha ao restaurar",
  MOVE_ERROR: "Falha ao mover",
  DELETE_ERROR: "Falha ao deletar",
} as const;
