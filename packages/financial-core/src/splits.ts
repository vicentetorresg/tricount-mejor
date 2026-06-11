import type { MoneyAmount, UserId } from '@tricount-mejor/types';

export interface SplitResult {
  user_id: UserId;
  amount: MoneyAmount;
}

/**
 * Divide an amount equally among participants.
 *
 * Remainder rule (deterministic):
 *   base = floor(amount / count)
 *   remainder = amount - (base * count)
 *   The first `remainder` participants (sorted by user_id ASC) get base + 1.
 *   The rest get base.
 *
 * This guarantees the sum equals exactly the total.
 */
export function calculateEqualSplit(
  amount: MoneyAmount,
  participantIds: UserId[],
): SplitResult[] {
  if (amount <= 0) {
    throw new Error('Amount must be greater than zero');
  }
  if (!Number.isInteger(amount)) {
    throw new Error('Amount must be an integer');
  }
  if (participantIds.length === 0) {
    throw new Error('At least one participant is required');
  }

  const sorted = [...participantIds].sort();
  const count = sorted.length;
  const base = Math.floor(amount / count);
  const remainder = amount - base * count;

  return sorted.map((userId, index) => ({
    user_id: userId,
    amount: index < remainder ? base + 1 : base,
  }));
}

/**
 * Validate that a set of splits sums exactly to the total amount.
 * Returns null if valid, or an error message string.
 */
export function validateSplit(
  totalAmount: MoneyAmount,
  splits: SplitResult[],
): string | null {
  if (totalAmount <= 0) {
    return 'Total amount must be greater than zero';
  }
  if (!Number.isInteger(totalAmount)) {
    return 'Total amount must be an integer';
  }
  if (splits.length === 0) {
    return 'At least one split is required';
  }

  for (const split of splits) {
    if (!Number.isInteger(split.amount)) {
      return `Split for ${split.user_id} must be an integer`;
    }
    if (split.amount < 0) {
      return `Split for ${split.user_id} must be non-negative`;
    }
  }

  const sum = splits.reduce((acc, s) => acc + s.amount, 0);
  if (sum !== totalAmount) {
    return `Splits sum to ${sum} but total is ${totalAmount}`;
  }

  return null;
}
