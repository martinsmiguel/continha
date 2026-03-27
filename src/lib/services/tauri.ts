/**
 * Tauri Service
 *
 * Handles all communication between frontend and Rust backend.
 * Wraps Tauri invoke calls with proper typing.
 */

import { invoke } from '@tauri-apps/api/core';
import type {
  Member,
  MemberId,
  CreateMemberRequest,
  UpdateMemberRequest,
  Transaction,
  TransactionId,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  LiquiditySummary,
  MemberLiquidity,
  Goal,
  GoalId,
  GoalContribution,
  GoalProgress,
  CreateGoalRequest,
  UpdateGoalRequest,
  CreateContributionRequest,
  ApiResult,
} from '$lib/types';

// =============================================================================
// ERROR HANDLING
// =============================================================================

/**
 * Extracts a readable error message from Tauri/Rust errors.
 * Tauri errors can be strings or objects with message property.
 */
function extractErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null) {
    // Check for Rust CommandError structure
    const err = error as { message?: string; code?: string };
    if (err.message) {
      return err.message;
    }
    // Try to get a meaningful string representation
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }
  return String(error);
}

// =============================================================================
// RESPONSE TRANSFORMERS
// =============================================================================

/**
 * Converts snake_case field names to camelCase for Transaction objects.
 * Rust backend returns snake_case, but frontend uses camelCase.
 */
function transformTransaction(response: any): Transaction {
  return {
    id: response.id,
    description: response.description,
    amountCents: response.amount_cents,
    currency: response.currency,
    transactionType: response.transaction_type,
    status: response.status,
    payerId: response.payer_id,
    payeeId: response.payee_id,
    paymentMethod: response.payment_method,
    transactionDate: response.transaction_date,
    createdAt: response.created_at,
    updatedAt: response.updated_at,
    createdBy: response.created_by,
    notes: response.notes,
  };
}

/**
 * Converts snake_case field names to camelCase for Member objects.
 */
function transformMember(response: any): Member {
  return {
    id: response.id,
    name: response.name,
    email: response.email,
    createdAt: response.created_at,
    isActive: response.is_active,
  };
}

// =============================================================================
// MEMBER COMMANDS
// =============================================================================

export async function createMember(request: CreateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const response = await invoke<any>('create_member', { request });
    return { success: true, data: transformMember(response) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function getMember(id: MemberId): Promise<ApiResult<Member | null>> {
  try {
    const member = await invoke<Member | null>('get_member', { id });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listMembers(): Promise<ApiResult<Member[]>> {
  try {
    const members = await invoke<Member[]>('list_members');
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listActiveMembers(): Promise<ApiResult<Member[]>> {
  try {
    const members = await invoke<Member[]>('list_active_members');
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function updateMember(request: UpdateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const member = await invoke<Member>('update_member', { request });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function deactivateMember(id: MemberId): Promise<ApiResult<Member>> {
  try {
    const member = await invoke<Member>('deactivate_member', { id });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function deleteMember(id: MemberId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_member', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

// =============================================================================
// TRANSACTION COMMANDS
// =============================================================================

export async function createTransaction(request: CreateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    // Convert camelCase to snake_case for Rust backend
    const rustRequest = {
      description: request.description,
      amount_cents: request.amountCents,
      transaction_type: request.transactionType,
      payer_id: request.payerId,
      payee_id: request.payeeId,
      payment_method: request.paymentMethod,
      transaction_date: request.transactionDate,
      created_by: request.createdBy,
      notes: request.notes,
      currency: request.currency,
    };

    // Pass as { request: ... } to match Rust function signature
    const response = await invoke<any>('create_transaction', { request: rustRequest });
    return { success: true, data: transformTransaction(response) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function getTransaction(id: TransactionId): Promise<ApiResult<Transaction | null>> {
  try {
    const response = await invoke<any>('get_transaction', { id });
    return { success: true, data: response ? transformTransaction(response) : null };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listTransactions(): Promise<ApiResult<Transaction[]>> {
  try {
    const response = await invoke<any[]>('list_transactions');
    return { success: true, data: response.map(transformTransaction) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listTransactionsByMember(memberId: MemberId): Promise<ApiResult<Transaction[]>> {
  try {
    const response = await invoke<any[]>('list_transactions_by_member', { memberId });
    return { success: true, data: response.map(transformTransaction) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listTransactionsByStatus(status: string): Promise<ApiResult<Transaction[]>> {
  try {
    const response = await invoke<any[]>('list_transactions_by_status', { status });
    return { success: true, data: response.map(transformTransaction) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listTransactionsByDateRange(
  startDate: string,
  endDate: string
): Promise<ApiResult<Transaction[]>> {
  try {
    const response = await invoke<any[]>('list_transactions_by_date_range', {
      startDate,
      endDate,
    });
    return { success: true, data: response.map(transformTransaction) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function updateTransaction(request: UpdateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    const response = await invoke<any>('update_transaction', { request });
    return { success: true, data: transformTransaction(response) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function deleteTransaction(id: TransactionId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_transaction', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function confirmTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const response = await invoke<any>('confirm_transaction', { id });
    return { success: true, data: transformTransaction(response) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function cancelTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const response = await invoke<any>('cancel_transaction', { id });
    return { success: true, data: transformTransaction(response) };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

// =============================================================================
// LIQUIDITY COMMANDS
// =============================================================================

export async function getGlobalLiquidity(): Promise<ApiResult<LiquiditySummary>> {
  try {
    const liquidity = await invoke<LiquiditySummary>('get_global_liquidity');
    return { success: true, data: liquidity };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function getMemberLiquidity(memberId: MemberId): Promise<ApiResult<MemberLiquidity>> {
  try {
    const liquidity = await invoke<MemberLiquidity>('get_member_liquidity', { memberId });
    return { success: true, data: liquidity };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function checkInsolvency(): Promise<ApiResult<boolean>> {
  try {
    const insolvent = await invoke<boolean>('check_insolvency');
    return { success: true, data: insolvent };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

// =============================================================================
// GOAL COMMANDS
// =============================================================================

export async function createGoal(request: CreateGoalRequest): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('create_goal', { request });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function getGoal(id: GoalId): Promise<ApiResult<Goal | null>> {
  try {
    const goal = await invoke<Goal | null>('get_goal', { id });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listGoals(): Promise<ApiResult<Goal[]>> {
  try {
    const goals = await invoke<Goal[]>('list_goals');
    return { success: true, data: goals };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listGoalsByStatus(status: string): Promise<ApiResult<Goal[]>> {
  try {
    const goals = await invoke<Goal[]>('list_goals_by_status', { status });
    return { success: true, data: goals };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function updateGoal(request: UpdateGoalRequest): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('update_goal', { request });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function deleteGoal(id: GoalId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_goal', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function cancelGoal(id: GoalId): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('cancel_goal', { id });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function createContribution(request: CreateContributionRequest): Promise<ApiResult<GoalContribution>> {
  try {
    const contribution = await invoke<GoalContribution>('create_contribution', { request });
    return { success: true, data: contribution };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listContributions(goalId: GoalId): Promise<ApiResult<GoalContribution[]>> {
  try {
    const contributions = await invoke<GoalContribution[]>('list_contributions', { goalId });
    return { success: true, data: contributions };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function getGoalProgress(goalId: GoalId): Promise<ApiResult<GoalProgress>> {
  try {
    const progress = await invoke<GoalProgress>('get_goal_progress', { goalId });
    return { success: true, data: progress };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

// =============================================================================
// PLANNER COMMANDS (File-based planners)
// =============================================================================

export interface CreatePlannerRequest {
  name: string;
  avatarId: string;
  avatarName: string;
  avatarEmail?: string;
}

export interface PlannerInfo {
  metadata: {
    version: string;
    name: string;
    id: string;
    createdAt: string;
    updatedAt: string;
    avatarId: string;
    memberCount: number;
    transactionCount: number;
    totalBalanceCents: number;
    currency: string;
  };
  dbPath: string;
}

export async function createPlanner(request: CreatePlannerRequest): Promise<ApiResult<PlannerInfo>> {
  try {
    const response = await invoke<PlannerInfo>('create_planner', { request });
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function loadPlannerDb(plannerPath: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('load_planner_db', { request: { planner_path: plannerPath } });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function listPlanners(avatarId?: string): Promise<ApiResult<PlannerInfo[]>> {
  try {
    const response = await invoke<PlannerInfo[]>('list_planners', { avatarId });
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function deletePlanner(plannerName: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('delete_planner', { plannerName });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function restorePlanner(plannerName: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('restore_planner', { plannerName });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}

export async function hardDeletePlanner(plannerName: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('hard_delete_planner', { plannerName });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } };
  }
}
