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
// MEMBER COMMANDS
// =============================================================================

export async function createMember(request: CreateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const member = await invoke<Member>('create_member', { request });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function getMember(id: MemberId): Promise<ApiResult<Member | null>> {
  try {
    const member = await invoke<Member | null>('get_member', { id });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listMembers(): Promise<ApiResult<Member[]>> {
  try {
    const members = await invoke<Member[]>('list_members');
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listActiveMembers(): Promise<ApiResult<Member[]>> {
  try {
    const members = await invoke<Member[]>('list_active_members');
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function updateMember(request: UpdateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const member = await invoke<Member>('update_member', { request });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function deactivateMember(id: MemberId): Promise<ApiResult<Member>> {
  try {
    const member = await invoke<Member>('deactivate_member', { id });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function deleteMember(id: MemberId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_member', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

// =============================================================================
// TRANSACTION COMMANDS
// =============================================================================

export async function createTransaction(request: CreateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    const transaction = await invoke<Transaction>('create_transaction', { request });
    return { success: true, data: transaction };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function getTransaction(id: TransactionId): Promise<ApiResult<Transaction | null>> {
  try {
    const transaction = await invoke<Transaction | null>('get_transaction', { id });
    return { success: true, data: transaction };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listTransactions(): Promise<ApiResult<Transaction[]>> {
  try {
    const transactions = await invoke<Transaction[]>('list_transactions');
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listTransactionsByMember(memberId: MemberId): Promise<ApiResult<Transaction[]>> {
  try {
    const transactions = await invoke<Transaction[]>('list_transactions_by_member', { memberId });
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listTransactionsByStatus(status: string): Promise<ApiResult<Transaction[]>> {
  try {
    const transactions = await invoke<Transaction[]>('list_transactions_by_status', { status });
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listTransactionsByDateRange(
  startDate: string,
  endDate: string
): Promise<ApiResult<Transaction[]>> {
  try {
    const transactions = await invoke<Transaction[]>('list_transactions_by_date_range', {
      startDate,
      endDate,
    });
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function updateTransaction(request: UpdateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    const transaction = await invoke<Transaction>('update_transaction', { request });
    return { success: true, data: transaction };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function deleteTransaction(id: TransactionId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_transaction', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function confirmTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const transaction = await invoke<Transaction>('confirm_transaction', { id });
    return { success: true, data: transaction };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function cancelTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const transaction = await invoke<Transaction>('cancel_transaction', { id });
    return { success: true, data: transaction };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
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
    return { success: false, error: { message: String(error) } };
  }
}

export async function getMemberLiquidity(memberId: MemberId): Promise<ApiResult<MemberLiquidity>> {
  try {
    const liquidity = await invoke<MemberLiquidity>('get_member_liquidity', { memberId });
    return { success: true, data: liquidity };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function checkInsolvency(): Promise<ApiResult<boolean>> {
  try {
    const insolvent = await invoke<boolean>('check_insolvency');
    return { success: true, data: insolvent };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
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
    return { success: false, error: { message: String(error) } };
  }
}

export async function getGoal(id: GoalId): Promise<ApiResult<Goal | null>> {
  try {
    const goal = await invoke<Goal | null>('get_goal', { id });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listGoals(): Promise<ApiResult<Goal[]>> {
  try {
    const goals = await invoke<Goal[]>('list_goals');
    return { success: true, data: goals };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listGoalsByStatus(status: string): Promise<ApiResult<Goal[]>> {
  try {
    const goals = await invoke<Goal[]>('list_goals_by_status', { status });
    return { success: true, data: goals };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function updateGoal(request: UpdateGoalRequest): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('update_goal', { request });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function deleteGoal(id: GoalId): Promise<ApiResult<void>> {
  try {
    await invoke('delete_goal', { id });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function cancelGoal(id: GoalId): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('cancel_goal', { id });
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function createContribution(request: CreateContributionRequest): Promise<ApiResult<GoalContribution>> {
  try {
    const contribution = await invoke<GoalContribution>('create_contribution', { request });
    return { success: true, data: contribution };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function listContributions(goalId: GoalId): Promise<ApiResult<GoalContribution[]>> {
  try {
    const contributions = await invoke<GoalContribution[]>('list_contributions', { goalId });
    return { success: true, data: contributions };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}

export async function getGoalProgress(goalId: GoalId): Promise<ApiResult<GoalProgress>> {
  try {
    const progress = await invoke<GoalProgress>('get_goal_progress', { goalId });
    return { success: true, data: progress };
  } catch (error) {
    return { success: false, error: { message: String(error) } };
  }
}
