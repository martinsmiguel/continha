import { invoke } from '@tauri-apps/api/core'
import type {
  Member,
  MemberId,
  CreateMemberRequest,
  UpdateMemberRequest,
  Transaction,
  TransactionId,
  TransactionType,
  TransactionStatus,
  PaymentMethod,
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
} from '@lib/types'

type RawMemberResponse = {
  id: number
  name: string
  email: string | null
  created_at: string
  is_active: boolean
}

type RawTransactionResponse = {
  id: number
  description: string
  amount_cents: number
  currency: string
  transaction_type: string
  status: string
  payer_id: number | null
  payer_name: string | null
  payee_id: number | null
  payee_name: string | null
  payment_method: string | null
  transaction_date: string
  created_at: string
  updated_at: string
  created_by: string
  created_by_name: string | null
  created_by_member_id: number | null
  updated_by_member_id: number | null
  updated_by_name: string | null
  notes: string | null
}

function extractErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error !== null) {
    const err = error as { message?: string; code?: string }
    if (err.message) return err.message
    try { return JSON.stringify(error) } catch { return String(error) }
  }
  return String(error)
}

function transformTransaction(response: RawTransactionResponse): Transaction {
  return {
    id: response.id,
    description: response.description,
    amountCents: response.amount_cents,
    currency: response.currency,
    transactionType: response.transaction_type as TransactionType,
    status: response.status as TransactionStatus,
    payerId: response.payer_id,
    payerName: response.payer_name ?? null,
    payeeId: response.payee_id,
    payeeName: response.payee_name ?? null,
    paymentMethod: response.payment_method as PaymentMethod | null,
    transactionDate: response.transaction_date,
    createdAt: response.created_at,
    updatedAt: response.updated_at,
    createdBy: response.created_by,
    createdByName: response.created_by_name ?? null,
    createdByMemberId: response.created_by_member_id ?? null,
    updatedByMemberId: response.updated_by_member_id ?? null,
    updatedByName: response.updated_by_name ?? null,
    notes: response.notes,
  }
}

function transformMember(response: RawMemberResponse): Member {
  return {
    id: response.id,
    name: response.name,
    email: response.email,
    createdAt: response.created_at,
    isActive: response.is_active,
  }
}

export async function createMember(request: CreateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const response = await invoke<RawMemberResponse>('create_member', { request })
    return { success: true, data: transformMember(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getMember(id: MemberId): Promise<ApiResult<Member | null>> {
  try {
    const member = await invoke<Member | null>('get_member', { id })
    return { success: true, data: member }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function updateMember(request: UpdateMemberRequest): Promise<ApiResult<Member>> {
  try {
    const response = await invoke<RawMemberResponse>('update_member', { request })
    return { success: true, data: transformMember(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function deleteMember(id: MemberId): Promise<ApiResult<void>> {
  try {
    await invoke<void>('delete_member', { id })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function listMembers(): Promise<ApiResult<Member[]>> {
  try {
    const members = await invoke<Member[]>('list_members')
    return { success: true, data: members }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function createTransaction(request: CreateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    const rustRequest = {
      description: request.description,
      amount_cents: request.amountCents,
      currency: request.currency ?? 'BRL',
      transaction_type: request.transactionType,
      payer_id: request.payerId,
      payee_id: request.payeeId ?? null,
      payment_method: request.paymentMethod ?? null,
      transaction_date: request.transactionDate,
      created_by: request.createdByMemberId,
      notes: request.notes ?? null,
    }
    const response = await invoke<RawTransactionResponse>('create_transaction', { request: rustRequest })
    return { success: true, data: transformTransaction(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getTransaction(id: TransactionId): Promise<ApiResult<Transaction | null>> {
  try {
    const response = await invoke<RawTransactionResponse | null>('get_transaction', { id })
    if (!response) return { success: true, data: null }
    return { success: true, data: transformTransaction(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function updateTransaction(request: UpdateTransactionRequest): Promise<ApiResult<Transaction>> {
  try {
    const rustRequest = {
      id: request.id,
      description: request.description,
      amount_cents: request.amountCents,
      payer_id: request.payerId,
      payee_id: request.payeeId ?? null,
      payment_method: request.paymentMethod ?? null,
      transaction_date: request.transactionDate,
      updated_by_member_id: request.updatedByMemberId ?? null,
      notes: request.notes ?? null,
    }
    const response = await invoke<RawTransactionResponse>('update_transaction', { request: rustRequest })
    return { success: true, data: transformTransaction(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function confirmTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const response = await invoke<RawTransactionResponse>('confirm_transaction', { id })
    return { success: true, data: transformTransaction(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function cancelTransaction(id: TransactionId): Promise<ApiResult<Transaction>> {
  try {
    const response = await invoke<RawTransactionResponse>('cancel_transaction', { id })
    return { success: true, data: transformTransaction(response) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function listTransactions(): Promise<ApiResult<Transaction[]>> {
  try {
    const raw = await invoke<RawTransactionResponse[]>('list_transactions')
    return { success: true, data: raw.map(transformTransaction) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function listTransactionsByStatus(status: string): Promise<ApiResult<Transaction[]>> {
  try {
    const raw = await invoke<RawTransactionResponse[]>('list_transactions_by_status', { status })
    return { success: true, data: raw.map(transformTransaction) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function deleteTransaction(id: TransactionId): Promise<ApiResult<void>> {
  try {
    await invoke<void>('delete_transaction', { id })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getLiquidity(): Promise<ApiResult<LiquiditySummary>> {
  try {
    const liquidity = await invoke<LiquiditySummary>('get_liquidity')
    return { success: true, data: liquidity }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getMemberLiquidity(memberId: MemberId): Promise<ApiResult<MemberLiquidity[]>> {
  try {
    const result = await invoke<MemberLiquidity[]>('get_member_liquidity', { memberId })
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function createGoal(request: CreateGoalRequest): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('create_goal', { request })
    return { success: true, data: goal }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getGoal(id: GoalId): Promise<ApiResult<Goal | null>> {
  try {
    const goal = await invoke<Goal | null>('get_goal', { id })
    return { success: true, data: goal }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function updateGoal(request: UpdateGoalRequest): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('update_goal', { request })
    return { success: true, data: goal }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function cancelGoal(id: GoalId): Promise<ApiResult<Goal>> {
  try {
    const goal = await invoke<Goal>('cancel_goal', { id })
    return { success: true, data: goal }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function deleteGoal(id: GoalId): Promise<ApiResult<void>> {
  try {
    await invoke<void>('delete_goal', { id })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function listGoals(): Promise<ApiResult<Goal[]>> {
  try {
    const goals = await invoke<Goal[]>('list_goals')
    return { success: true, data: goals }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function createContribution(request: CreateContributionRequest): Promise<ApiResult<GoalContribution>> {
  try {
    const contribution = await invoke<GoalContribution>('create_contribution', { request })
    return { success: true, data: contribution }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function listContributions(goalId: GoalId): Promise<ApiResult<GoalContribution[]>> {
  try {
    const contributions = await invoke<GoalContribution[]>('list_contributions', { goalId })
    return { success: true, data: contributions }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getGoalProgress(goalId: GoalId): Promise<ApiResult<GoalProgress>> {
  try {
    const progress = await invoke<GoalProgress>('get_goal_progress', { goalId })
    return { success: true, data: progress }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

// ─────────────────────────────────────────────────────────────
// Transactions by Member
// ─────────────────────────────────────────────────────────────

export async function listTransactionsByMember(memberId: MemberId): Promise<ApiResult<Transaction[]>> {
  try {
    const raw = await invoke<RawTransactionResponse[]>('list_transactions_by_member', { memberId })
    return { success: true, data: raw.map(transformTransaction) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

// ─────────────────────────────────────────────────────────────
// Member Management
// ─────────────────────────────────────────────────────────────

export async function listActiveMembers(): Promise<ApiResult<Member[]>> {
  try {
    const raw = await invoke<RawMemberResponse[]>('list_active_members')
    return { success: true, data: raw.map(transformMember) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function deactivateMember(id: MemberId): Promise<ApiResult<Member>> {
  try {
    await invoke<void>('deactivate_member', { id })
    const member = await getMember(id)
    if (!member.success || !member.data) {
      return { success: false, error: { message: 'Member not found after deactivation' } }
    }
    return { success: true, data: { ...member.data, isActive: false } }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

// ─────────────────────────────────────────────────────────────
// Notification Types
// ─────────────────────────────────────────────────────────────

export interface Notification {
  id: number
  recipient_member_id: number
  notification_type: string
  title: string
  message: string
  planner_db_path: string
  planner_name: string
  invitation_token: string
  sender_name: string
  is_read: boolean
  created_at: string
}

// ─────────────────────────────────────────────────────────────
// Notification Commands
// ─────────────────────────────────────────────────────────────

export async function getNotifications(memberId: number): Promise<ApiResult<Notification[]>> {
  try {
    const data = await invoke<Notification[]>('get_notifications', { memberId })
    return { success: true, data }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function markNotificationRead(notificationId: number): Promise<ApiResult<void>> {
  try {
    await invoke<void>('mark_notification_read', { notificationId })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function acceptInvitation(
  token: string,
  acceptingMemberId: number,
  plannerDbPath: string,
): Promise<ApiResult<void>> {
  try {
    await invoke<void>('accept_invitation', { token, acceptingMemberId, plannerDbPath })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function rejectInvitation(token: string, plannerDbPath: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('reject_invitation', { token, plannerDbPath })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

// ─────────────────────────────────────────────────────────────
// Planner Types
// ─────────────────────────────────────────────────────────────

interface RawPlannerMetadata {
  version: string
  name: string
  id: string
  created_at: string
  updated_at: string
  avatar_id: string
  member_count: number
  transaction_count: number
  total_balance_cents: number
  currency: string
  member_ids?: number[]
}

interface RawPlannerInfo {
  metadata: RawPlannerMetadata
  db_path: string
}

export interface PlannerInfo {
  metadata: {
    version: string
    name: string
    id: string
    createdAt: string
    updatedAt: string
    avatarId: string
    memberCount: number
    transactionCount: number
    totalBalanceCents: number
    currency: string
    memberIds?: number[]
  }
  dbPath: string
}

function transformPlannerInfo(raw: RawPlannerInfo): PlannerInfo {
  return {
    metadata: {
      version: raw.metadata.version,
      name: raw.metadata.name,
      id: raw.metadata.id,
      createdAt: raw.metadata.created_at,
      updatedAt: raw.metadata.updated_at,
      avatarId: raw.metadata.avatar_id,
      memberCount: raw.metadata.member_count,
      transactionCount: raw.metadata.transaction_count,
      totalBalanceCents: raw.metadata.total_balance_cents,
      currency: raw.metadata.currency,
      memberIds: raw.metadata.member_ids,
    },
    dbPath: raw.db_path,
  }
}

export interface CreatePlannerRequest {
  name: string
  avatar_id: string
  avatar_name: string
  avatar_email?: string
}

export interface PlannerMemberResponse {
  id: number
  planner_id: number
  member_id: number
  name: string | null
  email: string | null
  role: string
  can_create_transactions: boolean
  can_edit_transactions: boolean
  can_delete_transactions: boolean
  can_view_financials: boolean
  can_invite_members: boolean
  is_active: boolean
  invited_by_member_id: number | null
  invited_at: string
  accepted_at: string | null
  accepted_by_member_id: number | null
}

export interface InviteMemberRequest {
  planner_id: number
  recipient_member_id: number | null
  email?: string
  message?: string
  role: string
}

// ─────────────────────────────────────────────────────────────
// Planner Commands
// ─────────────────────────────────────────────────────────────

export async function listPlanners(memberId?: string | number): Promise<ApiResult<PlannerInfo[]>> {
  try {
    const parsedId = memberId != null ? Number(memberId) : null
    const raw = await invoke<RawPlannerInfo[]>('list_planners', { memberId: parsedId })
    return { success: true, data: raw.map(transformPlannerInfo) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function createPlanner(request: CreatePlannerRequest): Promise<ApiResult<PlannerInfo>> {
  try {
    const raw = await invoke<RawPlannerInfo>('create_planner', { request })
    return { success: true, data: transformPlannerInfo(raw) }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function loadPlannerDb(plannerPath: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('load_planner_db', { request: { planner_path: plannerPath } })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function deletePlanner(plannerName: string): Promise<ApiResult<void>> {
  try {
    await invoke<void>('delete_planner', { plannerName })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function getPlannerMembers(plannerId: number): Promise<ApiResult<PlannerMemberResponse[]>> {
  try {
    const data = await invoke<PlannerMemberResponse[]>('get_planner_members', { plannerId })
    return { success: true, data }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function inviteMember(
  senderMemberId: number,
  request: InviteMemberRequest,
): Promise<ApiResult<void>> {
  try {
    await invoke<void>('invite_member', { senderMemberId, request })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function updateMemberRole(
  senderMemberId: number,
  plannerMemberId: number,
  newRole: string,
): Promise<ApiResult<void>> {
  try {
    await invoke<void>('update_member_role', { requestingMemberId: senderMemberId, plannerMemberId, newRole })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}

export async function removeMemberFromPlanner(
  senderMemberId: number,
  plannerMemberId: number,
): Promise<ApiResult<void>> {
  try {
    await invoke<void>('remove_member_from_planner', { requestingMemberId: senderMemberId, plannerMemberId })
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: { message: extractErrorMessage(error) } }
  }
}
