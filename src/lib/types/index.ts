/**
 * TypeScript Type Definitions
 * 
 * Mirror of Rust types for frontend usage.
 * Keep synchronized with src-tauri/src/models/
 */

// =============================================================================
// GOAL TYPES
// =============================================================================

export type GoalId = number;
export type ContributionId = number;

export type GoalCategory = 'emergency' | 'vacation' | 'purchase' | 'education' | 'other';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export interface Goal {
  id: GoalId;
  name: string;
  description: string | null;
  targetAmountCents: number;
  currentAmountCents: number;
  currency: string;
  deadlineDate: string | null; // ISO 8601 date
  category: GoalCategory;
  priority: number;
  status: GoalStatus;
  ownerId: MemberId | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  createdBy: string;
  displayOrder: number;
}

export interface GoalContribution {
  id: ContributionId;
  goalId: GoalId;
  memberId: MemberId;
  amountCents: number;
  transactionId: TransactionId | null;
  contributionDate: string; // ISO 8601 date
  notes: string | null;
  createdAt: string; // ISO 8601
}

export interface GoalProgress {
  goalId: GoalId;
  percentage: number;
  currentCents: number;
  targetCents: number;
  remainingCents: number;
  isCompleted: boolean;
  isOverdue: boolean;
  daysRemaining: number | null;
  monthlyNeededCents: number | null;
}

export interface CreateGoalRequest {
  name: string;
  description?: string;
  targetAmountCents: number;
  currency?: string;
  deadlineDate?: string;
  category: GoalCategory;
  priority?: number;
  ownerId?: MemberId;
  createdBy: string;
}

export interface UpdateGoalRequest {
  id: GoalId;
  name?: string;
  description?: string | null;
  targetAmountCents?: number;
  deadlineDate?: string | null;
  category?: GoalCategory;
  priority?: number;
  ownerId?: MemberId | null;
  status?: GoalStatus;
  displayOrder?: number;
}

export interface CreateContributionRequest {
  goalId: GoalId;
  memberId: MemberId;
  amountCents: number;
  transactionId?: TransactionId;
  contributionDate: string;
  notes?: string;
}

// =============================================================================
// MEMBER TYPES
// =============================================================================

export type MemberId = number;

export interface Member {
  id: MemberId;
  name: string;
  email: string | null;
  createdAt: string; // ISO 8601
  isActive: boolean;
}

export interface CreateMemberRequest {
  name: string;
  email?: string;
}

export interface UpdateMemberRequest {
  id: MemberId;
  name?: string;
  email?: string | null;
}

// =============================================================================
// TRANSACTION TYPES
// =============================================================================

export type TransactionId = number;

export type TransactionType = 'expense' | 'income' | 'transfer';

export type TransactionStatus = 'pending' | 'confirmed' | 'cancelled';

export type PaymentMethod = 'cash' | 'debit' | 'credit' | 'transfer' | 'other';

export interface Transaction {
  id: TransactionId;
  description: string;
  amountCents: number;
  currency: string;
  transactionType: TransactionType;
  status: TransactionStatus;
  payerId: MemberId | null;
  payerName: string | null;
  payeeId: MemberId | null;
  payeeName: string | null;
  paymentMethod: PaymentMethod | null;
  transactionDate: string; // ISO 8601 date
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  createdBy: string;
  createdByName: string | null;
  createdByMemberId: MemberId | null;
  updatedByMemberId: MemberId | null;
  updatedByName: string | null;
  notes: string | null;
}

export interface CreateTransactionRequest {
  description: string;
  amountCents: number;
  currency?: string;
  transactionType: TransactionType;
  payerId: MemberId;
  payeeId?: MemberId;
  paymentMethod?: PaymentMethod;
  transactionDate: string;
  createdByMemberId: MemberId | null;
  notes?: string;
}

export interface UpdateTransactionRequest {
  id: TransactionId;
  description?: string;
  amountCents?: number;
  payerId?: MemberId;
  payeeId?: MemberId | null;
  paymentMethod?: PaymentMethod | null;
  transactionDate?: string;
  updatedByMemberId?: MemberId | null;
  notes?: string | null;
}

// =============================================================================
// LIQUIDITY TYPES
// =============================================================================

export interface LiquiditySummary {
  availableBalance: number;
  futureCommitments: number;
  realLiquidity: number;
}

export interface MemberLiquidity {
  memberId: MemberId;
  memberName: string;
  availableBalance: number;
  futureCommitments: number;
  realLiquidity: number;
}

// =============================================================================
// UI TYPES
// =============================================================================

export type GlassVariant = 'default' | 'elevated' | 'gradient';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type InputVariant = 'default' | 'error';

export interface TransactionDisplay extends Transaction {
  amountFormatted: string;
  isNegative: boolean;
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export interface ApiError {
  message: string;
  code?: string;
}

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };

// =============================================================================
// APP TYPES - Avatar and Planner Management
// =============================================================================

export type AvatarId = string;
export type PlannerId = string;

export interface Avatar {
  id: AvatarId;
  name: string;
  email: string | null;
  color: string; // hex color for avatar background
  initials: string;
  imageUrl: string | null;
  isArchived: boolean; // Soft delete flag
  createdAt: string; // ISO 8601
  lastAccessedAt: string; // ISO 8601
  archivedAt: string | null; // ISO 8601, null if not archived
}

export interface CreateAvatarRequest {
  name: string;
  email?: string;
  color?: string;
  imageUrl?: string;
  isArchived?: boolean;
}

export interface UpdateAvatarRequest {
  id: AvatarId;
  name?: string;
  email?: string | null;
  color?: string;
  imageUrl?: string | null;
}

export interface Planner {
  id: PlannerId;
  name: string;
  filePath: string;
  avatarId: AvatarId;
  totalBalance: number;
  memberCount: number;
  transactionCount: number;
  lastAccessedAt: string; // ISO 8601
  createdAt: string; // ISO 8601
  isLoaded: boolean;
}

export interface PlannerPreview {
  id: PlannerId;
  name: string;
  totalBalance: number;
  memberCount: number;
  transactionCount: number;
  lastAccessedAt: string;
}

export interface CreatePlannerRequest {
  name: string;
  avatarId: AvatarId;
}

export interface UpdatePlannerRequest {
  id: PlannerId;
  name?: string;
}

// =============================================================================
// APP STATE TYPES
// =============================================================================

export interface AppSession {
  currentAvatar: Avatar | null;
  currentPlanner: Planner | null;
  isAuthenticated: boolean;
}

export type AppView = 'launcher' | 'planner-select' | 'dashboard';
