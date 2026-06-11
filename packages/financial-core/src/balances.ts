import type { MoneyAmount, UserId, UserBalance } from '@tricount-mejor/types';

export interface ExpenseData {
  paid_by: UserId;
  splits: Array<{ user_id: UserId; amount: MoneyAmount }>;
}

/**
 * Calculate net balances for all users from a list of expenses.
 *
 * net_balance = total_paid - total_assigned
 *   positive -> user is owed money (creditor)
 *   negative -> user owes money (debtor)
 *   zero     -> balanced
 */
export function calculateBalances(expenses: ExpenseData[]): UserBalance[] {
  const paid = new Map<UserId, MoneyAmount>();
  const assigned = new Map<UserId, MoneyAmount>();

  for (const expense of expenses) {
    paid.set(expense.paid_by, (paid.get(expense.paid_by) ?? 0) + expense.splits.reduce((s, sp) => s + sp.amount, 0));

    for (const split of expense.splits) {
      assigned.set(split.user_id, (assigned.get(split.user_id) ?? 0) + split.amount);
    }
  }

  const allUsers = new Set([...paid.keys(), ...assigned.keys()]);
  const balances: UserBalance[] = [];

  for (const userId of allUsers) {
    const totalPaid = paid.get(userId) ?? 0;
    const totalAssigned = assigned.get(userId) ?? 0;
    balances.push({
      user_id: userId,
      total_paid: totalPaid,
      total_assigned: totalAssigned,
      net_balance: totalPaid - totalAssigned,
    });
  }

  return balances.sort((a, b) => a.user_id.localeCompare(b.user_id));
}
