import { calculateEqualSplit, validateSplit } from './splits';

describe('calculateEqualSplit', () => {
  it('should split evenly when divisible', () => {
    const result = calculateEqualSplit(30_000, ['a', 'b', 'c']);
    expect(result).toEqual([
      { user_id: 'a', amount: 10_000 },
      { user_id: 'b', amount: 10_000 },
      { user_id: 'c', amount: 10_000 },
    ]);
  });

  it('should handle remainder correctly', () => {
    // 10_000 / 3 = 3333 remainder 1
    const result = calculateEqualSplit(10_000, ['c', 'a', 'b']);
    // sorted: a, b, c -> first 1 gets 3334, rest get 3333
    expect(result).toEqual([
      { user_id: 'a', amount: 3_334 },
      { user_id: 'b', amount: 3_333 },
      { user_id: 'c', amount: 3_333 },
    ]);
    expect(result.reduce((s, r) => s + r.amount, 0)).toBe(10_000);
  });

  it('should handle remainder of 2', () => {
    // 10_001 / 3 = 3333 remainder 2
    const result = calculateEqualSplit(10_001, ['a', 'b', 'c']);
    expect(result).toEqual([
      { user_id: 'a', amount: 3_334 },
      { user_id: 'b', amount: 3_334 },
      { user_id: 'c', amount: 3_333 },
    ]);
    expect(result.reduce((s, r) => s + r.amount, 0)).toBe(10_001);
  });

  it('should handle single participant', () => {
    const result = calculateEqualSplit(50_000, ['solo']);
    expect(result).toEqual([{ user_id: 'solo', amount: 50_000 }]);
  });

  it('should handle two participants', () => {
    const result = calculateEqualSplit(15_001, ['x', 'y']);
    // 15001 / 2 = 7500 remainder 1
    expect(result).toEqual([
      { user_id: 'x', amount: 7_501 },
      { user_id: 'y', amount: 7_500 },
    ]);
    expect(result.reduce((s, r) => s + r.amount, 0)).toBe(15_001);
  });

  it('should sort participants deterministically by user_id', () => {
    const r1 = calculateEqualSplit(10_000, ['c', 'a', 'b']);
    const r2 = calculateEqualSplit(10_000, ['b', 'c', 'a']);
    expect(r1).toEqual(r2);
  });

  it('should throw on zero amount', () => {
    expect(() => calculateEqualSplit(0, ['a'])).toThrow('greater than zero');
  });

  it('should throw on no participants', () => {
    expect(() => calculateEqualSplit(1000, [])).toThrow('At least one');
  });

  it('should throw on decimal amount', () => {
    expect(() => calculateEqualSplit(100.5, ['a'])).toThrow('integer');
  });

  it('should always sum to exact total', () => {
    for (let n = 1; n <= 7; n++) {
      for (const amount of [1, 2, 3, 99, 100, 999, 10_000, 99_999, 1_000_000]) {
        const ids = Array.from({ length: n }, (_, i) => `user_${i}`);
        const result = calculateEqualSplit(amount, ids);
        const sum = result.reduce((s, r) => s + r.amount, 0);
        expect(sum).toBe(amount);
      }
    }
  });
});

describe('validateSplit', () => {
  it('should return null for valid split', () => {
    expect(validateSplit(10_000, [
      { user_id: 'a', amount: 5_000 },
      { user_id: 'b', amount: 5_000 },
    ])).toBeNull();
  });

  it('should return error if sum does not match', () => {
    expect(validateSplit(10_000, [
      { user_id: 'a', amount: 5_000 },
      { user_id: 'b', amount: 4_999 },
    ])).toContain('9999');
  });

  it('should return error for zero total', () => {
    expect(validateSplit(0, [{ user_id: 'a', amount: 0 }])).toContain('greater than zero');
  });

  it('should return error for empty splits', () => {
    expect(validateSplit(1000, [])).toContain('At least one');
  });

  it('should return error for negative split', () => {
    expect(validateSplit(1000, [{ user_id: 'a', amount: -500 }, { user_id: 'b', amount: 1500 }]))
      .toContain('non-negative');
  });

  it('should return error for decimal split', () => {
    expect(validateSplit(1000, [{ user_id: 'a', amount: 500.5 }, { user_id: 'b', amount: 499.5 }]))
      .toContain('integer');
  });
});
