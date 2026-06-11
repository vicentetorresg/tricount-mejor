import { calculateFees } from './fees';

describe('calculateFees', () => {
  it('should calculate fees for $100,000', () => {
    const result = calculateFees(100_000);

    expect(result.base_amount).toBe(100_000);
    expect(result.platform_fee_net).toBe(2_000);
    expect(result.platform_fee_vat).toBe(380);
    expect(result.platform_fee_gross).toBe(2_380);
    expect(result.processing_fee_net).toBe(2_500);
    expect(result.processing_fee_vat).toBe(475);
    expect(result.processing_fee_gross).toBe(2_975);
    expect(result.total_charge).toBe(105_355);
  });

  it('should calculate fees for $50,000', () => {
    const result = calculateFees(50_000);

    expect(result.platform_fee_net).toBe(1_000);
    expect(result.platform_fee_vat).toBe(190);
    expect(result.platform_fee_gross).toBe(1_190);
    expect(result.processing_fee_net).toBe(1_250);
    expect(result.processing_fee_vat).toBe(238); // round(1250 * 0.19) = 237.5 -> 238
    expect(result.processing_fee_gross).toBe(1_488);
    expect(result.total_charge).toBe(52_678);
  });

  it('should handle zero amount', () => {
    const result = calculateFees(0);

    expect(result.base_amount).toBe(0);
    expect(result.platform_fee_net).toBe(0);
    expect(result.platform_fee_gross).toBe(0);
    expect(result.processing_fee_net).toBe(0);
    expect(result.processing_fee_gross).toBe(0);
    expect(result.total_charge).toBe(0);
  });

  it('should handle small amounts', () => {
    const result = calculateFees(100);

    expect(result.platform_fee_net).toBe(2);
    expect(result.platform_fee_vat).toBe(0); // round(2 * 0.19) = 0.38 -> 0
    expect(result.processing_fee_net).toBe(3); // round(100 * 0.025) = 2.5 -> 3
    expect(result.processing_fee_vat).toBe(1); // round(3 * 0.19) = 0.57 -> 1
    expect(result.total_charge).toBe(106);
  });

  it('should throw on negative amount', () => {
    expect(() => calculateFees(-1)).toThrow('non-negative');
  });

  it('should throw on decimal amount', () => {
    expect(() => calculateFees(100.5)).toThrow('integer');
  });

  it('should produce integer results for any valid input', () => {
    for (let amount = 0; amount <= 1_000_000; amount += 7_777) {
      const result = calculateFees(amount);
      expect(Number.isInteger(result.platform_fee_net)).toBe(true);
      expect(Number.isInteger(result.platform_fee_vat)).toBe(true);
      expect(Number.isInteger(result.processing_fee_net)).toBe(true);
      expect(Number.isInteger(result.processing_fee_vat)).toBe(true);
      expect(Number.isInteger(result.total_charge)).toBe(true);
      expect(result.total_charge).toBe(
        result.base_amount + result.platform_fee_gross + result.processing_fee_gross
      );
    }
  });
});
