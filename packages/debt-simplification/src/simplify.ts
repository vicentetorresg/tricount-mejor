import type { SimplifiedDebt, UserBalance } from '@tricount-mejor/types';

/**
 * Simplify debts to minimize the number of payments.
 *
 * Algorithm (greedy, largest-first matching):
 * 1. Calculate net balance per user.
 * 2. Separate into creditors (positive balance) and debtors (negative balance).
 * 3. Sort both by absolute amount descending.
 * 4. Match largest debtor with largest creditor.
 * 5. Create obligation for min(|debtor|, |creditor|).
 * 6. Update balances, re-sort, repeat until all settled.
 *
 * Input: array of UserBalance (with net_balance already computed).
 * Output: array of SimplifiedDebt (from -> to -> amount).
 *
 * All amounts are positive integers in CLP.
 */
export function simplifyDebts(balances: UserBalance[]): SimplifiedDebt[] {
  // Build mutable balance map
  const balanceMap = new Map<string, number>();
  for (const b of balances) {
    const current = balanceMap.get(b.user_id) ?? 0;
    balanceMap.set(b.user_id, current + b.net_balance);
  }

  // Separate into creditors and debtors
  const creditors: Array<{ user_id: string; amount: number }> = [];
  const debtors: Array<{ user_id: string; amount: number }> = [];

  for (const [userId, balance] of balanceMap) {
    if (balance > 0) {
      creditors.push({ user_id: userId, amount: balance });
    } else if (balance < 0) {
      debtors.push({ user_id: userId, amount: -balance }); // store as positive
    }
  }

  // Sort descending by amount
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const result: SimplifiedDebt[] = [];

  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci]!;
    const debtor = debtors[di]!;

    const payment = Math.min(creditor.amount, debtor.amount);

    if (payment > 0) {
      result.push({
        from_user_id: debtor.user_id,
        to_user_id: creditor.user_id,
        amount: payment,
      });
    }

    creditor.amount -= payment;
    debtor.amount -= payment;

    if (creditor.amount === 0) ci++;
    if (debtor.amount === 0) di++;
  }

  return result;
}
