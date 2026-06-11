import type { FeeBreakdown, MoneyAmount } from '@tricount-mejor/types';
import { PLATFORM_FEE_RATE, PROCESSING_FEE_RATE, VAT_RATE } from './constants';

/**
 * Calculate fee breakdown for a card charge.
 *
 * All amounts are integers in CLP.
 * - Platform fee: 2% net + 19% IVA
 * - Processing fee: 2.5% net + 19% IVA
 *
 * Example for $100,000:
 *   platform_fee_net = round(100000 * 0.02) = 2000
 *   platform_fee_vat = round(2000 * 0.19) = 380
 *   platform_fee_gross = 2380
 *   processing_fee_net = round(100000 * 0.025) = 2500
 *   processing_fee_vat = round(2500 * 0.19) = 475
 *   processing_fee_gross = 2975
 *   total = 100000 + 2380 + 2975 = 105355
 */
export function calculateFees(baseAmount: MoneyAmount): FeeBreakdown {
  if (baseAmount < 0) {
    throw new Error('Base amount must be non-negative');
  }
  if (!Number.isInteger(baseAmount)) {
    throw new Error('Base amount must be an integer (CLP has no decimals)');
  }

  const platformFeeNet = Math.round(baseAmount * PLATFORM_FEE_RATE);
  const platformFeeVat = Math.round(platformFeeNet * VAT_RATE);
  const platformFeeGross = platformFeeNet + platformFeeVat;

  const processingFeeNet = Math.round(baseAmount * PROCESSING_FEE_RATE);
  const processingFeeVat = Math.round(processingFeeNet * VAT_RATE);
  const processingFeeGross = processingFeeNet + processingFeeVat;

  const totalCharge = baseAmount + platformFeeGross + processingFeeGross;

  return {
    base_amount: baseAmount,
    platform_fee_net: platformFeeNet,
    platform_fee_vat: platformFeeVat,
    platform_fee_gross: platformFeeGross,
    processing_fee_net: processingFeeNet,
    processing_fee_vat: processingFeeVat,
    processing_fee_gross: processingFeeGross,
    total_charge: totalCharge,
  };
}
