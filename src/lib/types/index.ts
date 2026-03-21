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
  payeeId: MemberId | null;
  paymentMethod: PaymentMethod | null;
  transactionDate: string; // ISO 8601 date
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  createdBy: string;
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
  createdBy: string;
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
  payerName?: string;
  payeeName?: string;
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
