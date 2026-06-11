import { simplifyDebts } from './simplify';
import type { UserBalance } from '@tricount-mejor/types';

function makeBalance(user_id: string, net_balance: number): UserBalance {
  return {
    user_id,
    total_paid: net_balance > 0 ? net_balance : 0,
    total_assigned: net_balance < 0 ? -net_balance : 0,
    net_balance,
  };
}

describe('simplifyDebts', () => {
  it('should handle the spec example', () => {
    // Ana debe recibir $60,000
    // Pedro debe recibir $20,000
    // Juan debe pagar $50,000
    // Maria debe pagar $30,000
    const balances: UserBalance[] = [
      makeBalance('ana', 60_000),
      makeBalance('pedro', 20_000),
      makeBalance('juan', -50_000),
      makeBalance('maria', -30_000),
    ];

    const result = simplifyDebts(balances);

    // Expected (largest debtor first):
    // Juan (50k) -> Ana (60k): pay 50k. Ana now has 10k left.
    // Maria (30k) -> Ana (10k): pay 10k. Ana done.
    // Maria (20k) -> Pedro (20k): pay 20k. Done.
    expect(result).toHaveLength(3);

    expect(result).toContainEqual({
      from_user_id: 'juan',
      to_user_id: 'ana',
      amount: 50_000,
    });
    expect(result).toContainEqual({
      from_user_id: 'maria',
      to_user_id: 'ana',
      amount: 10_000,
    });
    expect(result).toContainEqual({
      from_user_id: 'maria',
      to_user_id: 'pedro',
      amount: 20_000,
    });

    // Verify total transferred equals total owed
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(80_000);
  });

  it('should handle two users', () => {
    const result = simplifyDebts([
      makeBalance('a', 5_000),
      makeBalance('b', -5_000),
    ]);

    expect(result).toEqual([
      { from_user_id: 'b', to_user_id: 'a', amount: 5_000 },
    ]);
  });

  it('should handle already balanced group', () => {
    const result = simplifyDebts([
      makeBalance('a', 0),
      makeBalance('b', 0),
      makeBalance('c', 0),
    ]);

    expect(result).toEqual([]);
  });

  it('should handle single debtor multiple creditors', () => {
    const result = simplifyDebts([
      makeBalance('creditor1', 20_000),
      makeBalance('creditor2', 10_000),
      makeBalance('debtor', -30_000),
    ]);

    expect(result).toHaveLength(2);
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(30_000);
  });

  it('should handle single creditor multiple debtors', () => {
    const result = simplifyDebts([
      makeBalance('creditor', 30_000),
      makeBalance('debtor1', -20_000),
      makeBalance('debtor2', -10_000),
    ]);

    expect(result).toHaveLength(2);
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(30_000);
  });

  it('should handle equal amounts multiple pairs', () => {
    const result = simplifyDebts([
      makeBalance('a', 10_000),
      makeBalance('b', 10_000),
      makeBalance('c', -10_000),
      makeBalance('d', -10_000),
    ]);

    expect(result).toHaveLength(2);
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(20_000);
  });

  it('should handle rounding amounts', () => {
    const result = simplifyDebts([
      makeBalance('a', 3_334),
      makeBalance('b', 3_333),
      makeBalance('c', -3_334),
      makeBalance('d', -3_333),
    ]);

    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(6_667);
  });

  it('should handle excluded participant (zero balance)', () => {
    const result = simplifyDebts([
      makeBalance('payer', 20_000),
      makeBalance('participant1', -10_000),
      makeBalance('participant2', -10_000),
      makeBalance('excluded', 0),
    ]);

    // excluded should not appear in any debt
    for (const debt of result) {
      expect(debt.from_user_id).not.toBe('excluded');
      expect(debt.to_user_id).not.toBe('excluded');
    }
    expect(result).toHaveLength(2);
  });

  it('should preserve total amounts (conservation law)', () => {
    const balances: UserBalance[] = [
      makeBalance('a', 45_000),
      makeBalance('b', 15_000),
      makeBalance('c', -25_000),
      makeBalance('d', -20_000),
      makeBalance('e', -15_000),
    ];

    const result = simplifyDebts(balances);
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    const totalOwed = balances.filter(b => b.net_balance > 0).reduce((s, b) => s + b.net_balance, 0);
    expect(totalTransferred).toBe(totalOwed);
  });

  it('should handle empty balances', () => {
    expect(simplifyDebts([])).toEqual([]);
  });

  it('should handle one user', () => {
    expect(simplifyDebts([makeBalance('a', 0)])).toEqual([]);
  });

  it('should minimize number of payments', () => {
    // With 3 creditors and 3 debtors, greedy should produce <= 5 payments
    const result = simplifyDebts([
      makeBalance('c1', 30_000),
      makeBalance('c2', 20_000),
      makeBalance('c3', 10_000),
      makeBalance('d1', -25_000),
      makeBalance('d2', -20_000),
      makeBalance('d3', -15_000),
    ]);

    expect(result.length).toBeLessThanOrEqual(5);
    const totalTransferred = result.reduce((s, d) => s + d.amount, 0);
    expect(totalTransferred).toBe(60_000);
  });

  it('should handle custom split scenario', () => {
    // User A paid 100k, split: A=20k, B=30k, C=50k
    // A: paid 100k, assigned 20k -> +80k
    // B: paid 0, assigned 30k -> -30k
    // C: paid 0, assigned 50k -> -50k
    const result = simplifyDebts([
      makeBalance('a', 80_000),
      makeBalance('b', -30_000),
      makeBalance('c', -50_000),
    ]);

    expect(result).toHaveLength(2);
    expect(result).toContainEqual({
      from_user_id: 'c',
      to_user_id: 'a',
      amount: 50_000,
    });
    expect(result).toContainEqual({
      from_user_id: 'b',
      to_user_id: 'a',
      amount: 30_000,
    });
  });
});
