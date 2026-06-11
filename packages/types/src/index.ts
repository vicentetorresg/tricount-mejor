// ============================================================
// Tricount Mejor - Shared Types
// ============================================================

// --- Primitives ---

/** All money amounts are integers in CLP (no decimals) */
export type MoneyAmount = number;

export type Currency = 'CLP';

export type Timezone = string;

export type UserId = string;
export type GroupId = string;
export type ExpenseId = string;
export type SettlementId = string;
export type ObligationId = string;
export type AuthorizationId = string;
export type LedgerEntryId = string;
export type PaymentMethodId = string;
export type InvitationId = string;
export type DisputeId = string;

// --- Enums ---

export const SettlementMode = {
  MANUAL_TRANSFER: 'MANUAL_TRANSFER',
  CARD_CHARGE: 'CARD_CHARGE',
} as const;
export type SettlementMode = (typeof SettlementMode)[keyof typeof SettlementMode];

export const GroupMemberRole = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
} as const;
export type GroupMemberRole = (typeof GroupMemberRole)[keyof typeof GroupMemberRole];

export const GroupMemberStatus = {
  INVITED: 'INVITED',
  PENDING_REGISTRATION: 'PENDING_REGISTRATION',
  ACTIVE: 'ACTIVE',
  REJECTED: 'REJECTED',
  REMOVED: 'REMOVED',
  BLOCKED: 'BLOCKED',
} as const;
export type GroupMemberStatus = (typeof GroupMemberStatus)[keyof typeof GroupMemberStatus];

export const ExpenseCategory = {
  ACCOMMODATION: 'ACCOMMODATION',
  FOOD: 'FOOD',
  TRANSPORT: 'TRANSPORT',
  SHOPPING: 'SHOPPING',
  ACTIVITIES: 'ACTIVITIES',
  OTHER: 'OTHER',
} as const;
export type ExpenseCategory = (typeof ExpenseCategory)[keyof typeof ExpenseCategory];

export const SplitMethod = {
  EQUAL: 'EQUAL',
  CUSTOM_AMOUNTS: 'CUSTOM_AMOUNTS',
  PERCENTAGES: 'PERCENTAGES',
} as const;
export type SplitMethod = (typeof SplitMethod)[keyof typeof SplitMethod];

export const ExpenseStatus = {
  DRAFT: 'DRAFT',
  REGISTERED: 'REGISTERED',
  PENDING_SETTLEMENT: 'PENDING_SETTLEMENT',
  INCLUDED_IN_SETTLEMENT: 'INCLUDED_IN_SETTLEMENT',
  PARTIALLY_SETTLED: 'PARTIALLY_SETTLED',
  SETTLED: 'SETTLED',
  DISPUTED: 'DISPUTED',
  CANCELLED: 'CANCELLED',
} as const;
export type ExpenseStatus = (typeof ExpenseStatus)[keyof typeof ExpenseStatus];

export const ObligationStatus = {
  OPEN: 'OPEN',
  PENDING_AUTHORIZATION: 'PENDING_AUTHORIZATION',
  AUTHORIZED: 'AUTHORIZED',
  PAID: 'PAID',
  NOT_PAID: 'NOT_PAID',
  DISPUTED: 'DISPUTED',
  CANCELLED: 'CANCELLED',
  SUPERSEDED: 'SUPERSEDED',
} as const;
export type ObligationStatus = (typeof ObligationStatus)[keyof typeof ObligationStatus];

export const AuthorizationStatus = {
  PENDING: 'PENDING',
  AUTHORIZED: 'AUTHORIZED',
  CHARGE_PROCESSING: 'CHARGE_PROCESSING',
  PAID: 'PAID',
  NOT_PAID: 'NOT_PAID',
  EXPIRED: 'EXPIRED',
  REJECTED: 'REJECTED',
  DISPUTED: 'DISPUTED',
  CANCELLED: 'CANCELLED',
  CHARGE_FAILED: 'CHARGE_FAILED',
} as const;
export type AuthorizationStatus = (typeof AuthorizationStatus)[keyof typeof AuthorizationStatus];

export const SettlementStatus = {
  DRAFT: 'DRAFT',
  CALCULATED: 'CALCULATED',
  AUTHORIZATION_PENDING: 'AUTHORIZATION_PENDING',
  PARTIALLY_AUTHORIZED: 'PARTIALLY_AUTHORIZED',
  AUTHORIZED: 'AUTHORIZED',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  PARTIALLY_NOT_PAID: 'PARTIALLY_NOT_PAID',
  NOT_PAID: 'NOT_PAID',
  PARTIALLY_FAILED: 'PARTIALLY_FAILED',
  DISPUTED: 'DISPUTED',
  CANCELLED: 'CANCELLED',
  CLOSED: 'CLOSED',
} as const;
export type SettlementStatus = (typeof SettlementStatus)[keyof typeof SettlementStatus];

export const ManualPaymentStatus = {
  PENDING: 'PENDING',
  MARKED_AS_PAID: 'MARKED_AS_PAID',
  CONFIRMED: 'CONFIRMED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
} as const;
export type ManualPaymentStatus = (typeof ManualPaymentStatus)[keyof typeof ManualPaymentStatus];

export const NotPaidReason = {
  USER_DID_NOT_AUTHORIZE: 'USER_DID_NOT_AUTHORIZE',
  USER_CHOSE_NOT_TO_PAY: 'USER_CHOSE_NOT_TO_PAY',
  CHARGE_FAILED: 'CHARGE_FAILED',
  AUTHORIZATION_EXPIRED: 'AUTHORIZATION_EXPIRED',
} as const;
export type NotPaidReason = (typeof NotPaidReason)[keyof typeof NotPaidReason];

export const ChargeFailureReason = {
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  CARD_EXPIRED: 'CARD_EXPIRED',
  CARD_BLOCKED: 'CARD_BLOCKED',
  PROVIDER_ERROR: 'PROVIDER_ERROR',
  TIMEOUT: 'TIMEOUT',
  UNKNOWN: 'UNKNOWN',
} as const;
export type ChargeFailureReason = (typeof ChargeFailureReason)[keyof typeof ChargeFailureReason];

export const DisputeReason = {
  UNRECOGNIZED: 'UNRECOGNIZED',
  DID_NOT_PARTICIPATE: 'DID_NOT_PARTICIPATE',
  INCORRECT_AMOUNT: 'INCORRECT_AMOUNT',
  ALREADY_PAID: 'ALREADY_PAID',
  DUPLICATE: 'DUPLICATE',
  OTHER: 'OTHER',
} as const;
export type DisputeReason = (typeof DisputeReason)[keyof typeof DisputeReason];

export const LedgerEntryType = {
  EXPENSE_CREATED: 'EXPENSE_CREATED',
  EXPENSE_SHARE_ASSIGNED: 'EXPENSE_SHARE_ASSIGNED',
  EXPENSE_CANCELLED: 'EXPENSE_CANCELLED',
  PLATFORM_FEE_CALCULATED: 'PLATFORM_FEE_CALCULATED',
  PROCESSING_FEE_CALCULATED: 'PROCESSING_FEE_CALCULATED',
  SETTLEMENT_CREATED: 'SETTLEMENT_CREATED',
  AUTHORIZATION_CREATED: 'AUTHORIZATION_CREATED',
  AUTHORIZATION_EXPIRED: 'AUTHORIZATION_EXPIRED',
  PAYMENT_NOT_PAID: 'PAYMENT_NOT_PAID',
  PAYMENT_RECALCULATED: 'PAYMENT_RECALCULATED',
  CARD_CHARGE_PENDING: 'CARD_CHARGE_PENDING',
  CARD_CHARGE_SUCCEEDED: 'CARD_CHARGE_SUCCEEDED',
  CARD_CHARGE_FAILED: 'CARD_CHARGE_FAILED',
  MANUAL_PAYMENT_MARKED: 'MANUAL_PAYMENT_MARKED',
  MANUAL_PAYMENT_CONFIRMED: 'MANUAL_PAYMENT_CONFIRMED',
  REFUND_PENDING: 'REFUND_PENDING',
  REFUND_COMPLETED: 'REFUND_COMPLETED',
  ADJUSTMENT: 'ADJUSTMENT',
} as const;
export type LedgerEntryType = (typeof LedgerEntryType)[keyof typeof LedgerEntryType];

export const NotificationType = {
  PAYMENT_AUTHORIZATION_REQUIRED: 'PAYMENT_AUTHORIZATION_REQUIRED',
  PAYMENT_AUTHORIZATION_REMINDER: 'PAYMENT_AUTHORIZATION_REMINDER',
  PAYMENT_AUTHORIZATION_EXPIRING: 'PAYMENT_AUTHORIZATION_EXPIRING',
  PAYMENT_NOT_PAID: 'PAYMENT_NOT_PAID',
  PAYMENT_RECALCULATED: 'PAYMENT_RECALCULATED',
  CARD_CHARGE_SUCCEEDED: 'CARD_CHARGE_SUCCEEDED',
  CARD_CHARGE_FAILED: 'CARD_CHARGE_FAILED',
  EXPENSE_DISPUTED: 'EXPENSE_DISPUTED',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const CardBrand = {
  VISA: 'VISA',
  MASTERCARD: 'MASTERCARD',
  AMEX: 'AMEX',
  OTHER: 'OTHER',
} as const;
export type CardBrand = (typeof CardBrand)[keyof typeof CardBrand];

export const DeclaredCardType = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT',
  PREPAID: 'PREPAID',
} as const;
export type DeclaredCardType = (typeof DeclaredCardType)[keyof typeof DeclaredCardType];

export const PaymentMethodStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  REMOVED: 'REMOVED',
} as const;
export type PaymentMethodStatus = (typeof PaymentMethodStatus)[keyof typeof PaymentMethodStatus];

export const AccountStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DELETION_REQUESTED: 'DELETION_REQUESTED',
  DELETED: 'DELETED',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

export const SettlementFrequencyDays = {
  DAILY: 1,
  EVERY_2_DAYS: 2,
  EVERY_3_DAYS: 3,
  EVERY_5_DAYS: 5,
  WEEKLY: 7,
  MANUAL: null,
} as const;

// --- Interfaces ---

export interface Profile {
  id: UserId;
  email: string;
  name: string;
  avatar_url: string | null;
  account_status: AccountStatus;
  terms_accepted_at: string | null;
  terms_version: string | null;
  push_tokens: string[];
  timezone: Timezone;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: GroupId;
  name: string;
  description: string | null;
  image_url: string | null;
  currency: Currency;
  settlement_mode: SettlementMode;
  start_date: string | null;
  end_date: string | null;
  is_closed: boolean;
  is_invitation_closed: boolean;
  created_by: UserId;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  group_id: GroupId;
  user_id: UserId | null;
  temporary_name: string | null;
  role: GroupMemberRole;
  status: GroupMemberStatus;
  joined_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Expense {
  id: ExpenseId;
  group_id: GroupId;
  description: string;
  category: ExpenseCategory;
  amount: MoneyAmount;
  currency: Currency;
  expense_date: string;
  paid_by: UserId;
  split_method: SplitMethod;
  receipt_url: string | null;
  notes: string | null;
  status: ExpenseStatus;
  created_by: UserId;
  created_at: string;
  updated_at: string;
}

export interface ExpenseSplit {
  id: string;
  expense_id: ExpenseId;
  user_id: UserId | null;
  member_id: string;
  amount: MoneyAmount;
  percentage: number | null;
  created_at: string;
}

export interface LedgerEntry {
  id: LedgerEntryId;
  group_id: GroupId;
  from_user_id: UserId | null;
  to_user_id: UserId | null;
  expense_id: ExpenseId | null;
  settlement_id: SettlementId | null;
  authorization_id: AuthorizationId | null;
  amount: MoneyAmount;
  currency: Currency;
  entry_type: LedgerEntryType;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface PaymentObligation {
  id: ObligationId;
  group_id: GroupId;
  debtor_user_id: UserId;
  creditor_user_id: UserId;
  base_amount: MoneyAmount;
  remaining_amount: MoneyAmount;
  currency: Currency;
  status: ObligationStatus;
  original_obligation_id: ObligationId | null;
  source_settlement_id: SettlementId | null;
  current_authorization_id: AuthorizationId | null;
  last_recalculated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentAuthorization {
  id: AuthorizationId;
  settlement_id: SettlementId;
  payment_obligation_id: ObligationId;
  user_id: UserId;
  payment_method_id: PaymentMethodId | null;
  base_amount: MoneyAmount;
  platform_fee_net: MoneyAmount;
  platform_fee_vat: MoneyAmount;
  platform_fee_gross: MoneyAmount;
  processing_fee_net: MoneyAmount;
  processing_fee_vat: MoneyAmount;
  processing_fee_gross: MoneyAmount;
  total_authorized: MoneyAmount;
  currency: Currency;
  status: AuthorizationStatus;
  valid_on_date: string;
  expires_at: string;
  authorized_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  not_paid_reason: NotPaidReason | null;
  terms_version: string | null;
  idempotency_key: string;
  supersedes_authorization_id: AuthorizationId | null;
  superseded_by_authorization_id: AuthorizationId | null;
  created_at: string;
  updated_at: string;
}

export interface FeeBreakdown {
  base_amount: MoneyAmount;
  platform_fee_net: MoneyAmount;
  platform_fee_vat: MoneyAmount;
  platform_fee_gross: MoneyAmount;
  processing_fee_net: MoneyAmount;
  processing_fee_vat: MoneyAmount;
  processing_fee_gross: MoneyAmount;
  total_charge: MoneyAmount;
}

export interface UserBalance {
  user_id: UserId;
  total_paid: MoneyAmount;
  total_assigned: MoneyAmount;
  net_balance: MoneyAmount;
}

export interface SimplifiedDebt {
  from_user_id: UserId;
  to_user_id: UserId;
  amount: MoneyAmount;
}

export interface SettlementSchedule {
  id: string;
  group_id: GroupId;
  settlement_frequency_days: number | null;
  execution_time: string;
  timezone: Timezone;
  authorization_window_hours: number;
  next_execution_at: string | null;
  last_execution_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BankAccount {
  id: string;
  user_id: UserId;
  holder_name: string;
  rut: string;
  bank: string;
  account_type: string;
  account_number: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentMethod {
  id: PaymentMethodId;
  user_id: UserId;
  provider_token: string;
  brand: CardBrand;
  last_four: string;
  expiry_month: number | null;
  expiry_year: number | null;
  declared_type: DeclaredCardType | null;
  status: PaymentMethodStatus;
  terms_accepted_at: string;
  terms_version: string;
  created_at: string;
  updated_at: string;
}

export interface Settlement {
  id: SettlementId;
  group_id: GroupId;
  period_start: string;
  period_end: string;
  status: SettlementStatus;
  total_base_amount: MoneyAmount;
  total_platform_fees: MoneyAmount;
  total_processing_fees: MoneyAmount;
  total_amount: MoneyAmount;
  currency: Currency;
  created_at: string;
  updated_at: string;
}

export interface Dispute {
  id: DisputeId;
  expense_id: ExpenseId;
  user_id: UserId;
  reason: DisputeReason;
  description: string | null;
  status: 'OPEN' | 'RESOLVED' | 'REJECTED';
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

// --- Payment Provider Interface ---

export interface CreateCustomerRequest {
  user_id: UserId;
  email: string;
  name: string;
}

export interface CreateCustomerResponse {
  provider_customer_id: string;
}

export interface TokenizeCardRequest {
  provider_customer_id: string;
  card_number: string;
  expiry_month: number;
  expiry_year: number;
  cvv: string;
}

export interface TokenizeCardResponse {
  provider_token: string;
  brand: CardBrand;
  last_four: string;
  expiry_month: number;
  expiry_year: number;
}

export interface ChargeRequest {
  provider_token: string;
  amount: MoneyAmount;
  currency: Currency;
  idempotency_key: string;
  description: string;
}

export interface ChargeResponse {
  provider_charge_id: string;
  status: 'SUCCESS' | 'FAILED';
  failure_reason?: ChargeFailureReason;
}

export interface RefundRequest {
  provider_charge_id: string;
  amount: MoneyAmount;
}

export interface RefundResponse {
  provider_refund_id: string;
  status: 'SUCCESS' | 'FAILED';
}

export interface PaymentProvider {
  createCustomer(req: CreateCustomerRequest): Promise<CreateCustomerResponse>;
  tokenizeCard(req: TokenizeCardRequest): Promise<TokenizeCardResponse>;
  chargePaymentMethod(req: ChargeRequest): Promise<ChargeResponse>;
  refundCharge(req: RefundRequest): Promise<RefundResponse>;
  getChargeStatus(provider_charge_id: string): Promise<ChargeResponse>;
  processWebhook(payload: unknown, signature: string): Promise<{ event_type: string; data: unknown }>;
  removePaymentMethod(provider_token: string): Promise<void>;
}
