import { calculateBalances } from './balances';

describe('calculateBalances', () => {
  it('should calculate balances for simple case', () => {
    const result = calculateBalances([
      {
        paid_by: 'ana',
        splits: [
          { user_id: 'ana', amount: 10_000 },
          { user_id: 'pedro', amount: 10_000 },
          { user_id: 'juan', amount: 10_000 },
        ],
      },
    ]);

    expect(result).toEqual([
      { user_id: 'ana', total_paid: 30_000, total_assigned: 10_000, net_balance: 20_000 },
      { user_id: 'juan', total_paid: 0, total_assigned: 10_000, net_balance: -10_000 },
      { user_id: 'pedro', total_paid: 0, total_assigned: 10_000, net_balance: -10_000 },
    ]);
  });

  it('should handle multiple expenses', () => {
    const result = calculateBalances([
      {
        paid_by: 'ana',
        splits: [
          { user_id: 'ana', amount: 5_000 },
          { user_id: 'pedro', amount: 5_000 },
        ],
      },
      {
        paid_by: 'pedro',
        splits: [
          { user_id: 'ana', amount: 3_000 },
          { user_id: 'pedro', amount: 3_000 },
        ],
      },
    ]);

    const ana = result.find(b => b.user_id === 'ana')!;
    const pedro = result.find(b => b.user_id === 'pedro')!;

    expect(ana.total_paid).toBe(10_000);
    expect(ana.total_assigned).toBe(8_000);
    expect(ana.net_balance).toBe(2_000);

    expect(pedro.total_paid).toBe(6_000);
    expect(pedro.total_assigned).toBe(8_000);
    expect(pedro.net_balance).toBe(-2_000);
  });

  it('should return balanced when even', () => {
    const result = calculateBalances([
      {
        paid_by: 'a',
        splits: [
          { user_id: 'a', amount: 5_000 },
          { user_id: 'b', amount: 5_000 },
        ],
      },
      {
        paid_by: 'b',
        splits: [
          { user_id: 'a', amount: 5_000 },
          { user_id: 'b', amount: 5_000 },
        ],
      },
    ]);

    for (const balance of result) {
      expect(balance.net_balance).toBe(0);
    }
  });

  it('should handle empty expenses', () => {
    expect(calculateBalances([])).toEqual([]);
  });

  it('should handle partial participation', () => {
    const result = calculateBalances([
      {
        paid_by: 'ana',
        splits: [
          { user_id: 'ana', amount: 15_000 },
          { user_id: 'juan', amount: 15_000 },
        ],
      },
      {
        paid_by: 'ana',
        splits: [
          { user_id: 'ana', amount: 10_000 },
          { user_id: 'pedro', amount: 10_000 },
          { user_id: 'maria', amount: 10_000 },
        ],
      },
    ]);

    const ana = result.find(b => b.user_id === 'ana')!;
    expect(ana.total_paid).toBe(60_000);
    expect(ana.total_assigned).toBe(25_000);
    expect(ana.net_balance).toBe(35_000);

    const juan = result.find(b => b.user_id === 'juan')!;
    expect(juan.net_balance).toBe(-15_000);

    const pedro = result.find(b => b.user_id === 'pedro')!;
    expect(pedro.net_balance).toBe(-10_000);

    const maria = result.find(b => b.user_id === 'maria')!;
    expect(maria.net_balance).toBe(-10_000);
  });

  it('should sum net balances to zero', () => {
    const result = calculateBalances([
      {
        paid_by: 'a',
        splits: [
          { user_id: 'a', amount: 3_000 },
          { user_id: 'b', amount: 4_000 },
          { user_id: 'c', amount: 3_000 },
        ],
      },
      {
        paid_by: 'b',
        splits: [
          { user_id: 'a', amount: 2_500 },
          { user_id: 'c', amount: 2_500 },
        ],
      },
    ]);

    const totalNetBalance = result.reduce((s, b) => s + b.net_balance, 0);
    expect(totalNetBalance).toBe(0);
  });
});
