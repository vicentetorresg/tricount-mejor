import { z } from 'zod';
import {
  SettlementMode,
  ExpenseCategory,
  SplitMethod,
  DeclaredCardType,
  DisputeReason,
} from '@tricount-mejor/types';

// --- Primitives ---

export const moneyAmount = z.number().int().positive();
export const moneyAmountNonNegative = z.number().int().nonnegative();
export const percentage = z.number().min(0).max(100);
export const clpCurrency = z.literal('CLP');

// --- Group ---

export const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).nullable().optional(),
  image_url: z.string().url().nullable().optional(),
  currency: clpCurrency.default('CLP'),
  settlement_mode: z.enum([SettlementMode.MANUAL_TRANSFER, SettlementMode.CARD_CHARGE]),
  start_date: z.string().datetime().nullable().optional(),
  end_date: z.string().datetime().nullable().optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

// --- Expense ---

export const createExpenseSchema = z.object({
  group_id: z.string().uuid(),
  description: z.string().min(1).max(200),
  category: z.enum([
    ExpenseCategory.ACCOMMODATION,
    ExpenseCategory.FOOD,
    ExpenseCategory.TRANSPORT,
    ExpenseCategory.SHOPPING,
    ExpenseCategory.ACTIVITIES,
    ExpenseCategory.OTHER,
  ]),
  amount: moneyAmount,
  expense_date: z.string().datetime(),
  paid_by: z.string().uuid(),
  split_method: z.enum([
    SplitMethod.EQUAL,
    SplitMethod.CUSTOM_AMOUNTS,
    SplitMethod.PERCENTAGES,
  ]),
  receipt_url: z.string().url().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  participants: z.array(z.object({
    member_id: z.string().uuid(),
    user_id: z.string().uuid().nullable().optional(),
    amount: moneyAmountNonNegative.optional(),
    percentage: percentage.optional(),
  })).min(1),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

// --- Invitation ---

export const inviteByEmailSchema = z.object({
  group_id: z.string().uuid(),
  email: z.string().email(),
});

export const inviteTemporarySchema = z.object({
  group_id: z.string().uuid(),
  name: z.string().min(1).max(100),
});

// --- Bank Account ---

export const bankAccountSchema = z.object({
  holder_name: z.string().min(1).max(200),
  rut: z.string().min(7).max(12),
  bank: z.string().min(1).max(100),
  account_type: z.string().min(1).max(50),
  account_number: z.string().min(1).max(30),
  email: z.string().email(),
});

export type BankAccountInput = z.infer<typeof bankAccountSchema>;

// --- Payment Method ---

export const registerCardSchema = z.object({
  card_number: z.string().min(13).max(19),
  expiry_month: z.number().int().min(1).max(12),
  expiry_year: z.number().int().min(2024).max(2040),
  cvv: z.string().min(3).max(4),
  declared_type: z.enum([
    DeclaredCardType.DEBIT,
    DeclaredCardType.CREDIT,
    DeclaredCardType.PREPAID,
  ]).nullable().optional(),
});

export type RegisterCardInput = z.infer<typeof registerCardSchema>;

// --- Settlement Schedule ---

export const settlementScheduleSchema = z.object({
  settlement_frequency_days: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(5),
    z.literal(7),
    z.null(),
  ]),
  execution_time: z.string().regex(/^\d{2}:\d{2}$/, 'Format HH:MM'),
  timezone: z.string().default('America/Santiago'),
  authorization_window_hours: z.number().int().min(1).max(24).default(24),
});

export type SettlementScheduleInput = z.infer<typeof settlementScheduleSchema>;

// --- Dispute ---

export const createDisputeSchema = z.object({
  expense_id: z.string().uuid(),
  reason: z.enum([
    DisputeReason.UNRECOGNIZED,
    DisputeReason.DID_NOT_PARTICIPATE,
    DisputeReason.INCORRECT_AMOUNT,
    DisputeReason.ALREADY_PAID,
    DisputeReason.DUPLICATE,
    DisputeReason.OTHER,
  ]),
  description: z.string().max(500).nullable().optional(),
});

export type CreateDisputeInput = z.infer<typeof createDisputeSchema>;

// --- Profile ---

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatar_url: z.string().url().nullable().optional(),
  timezone: z.string().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
