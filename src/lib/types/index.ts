/**
 * TypeScript Type Definitions
 * 
 * Mirror of Rust types for frontend usage.
 * Keep synchronized with src-tauri/src/models/
 */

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
