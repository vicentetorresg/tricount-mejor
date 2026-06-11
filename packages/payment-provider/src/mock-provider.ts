import type {
  PaymentProvider,
  CreateCustomerRequest,
  CreateCustomerResponse,
  TokenizeCardRequest,
  TokenizeCardResponse,
  ChargeRequest,
  ChargeResponse,
  RefundRequest,
  RefundResponse,
  CardBrand,
  ChargeFailureReason,
} from '@tricount-mejor/types';

/**
 * Mock Payment Provider for MVP.
 *
 * Simulates card tokenization, charges, and refunds.
 * Replace this with a real provider (e.g., Transbank, Stripe) for production.
 *
 * Behavior:
 * - Cards starting with "4" are Visa, "5" are Mastercard
 * - Charges fail if amount ends in "99" (simulates insufficient funds)
 * - Charges fail if card token contains "expired" (simulates expired card)
 * - All other charges succeed
 * - Refunds always succeed
 *
 * TODO: Replace with real provider implementation.
 * See docs/production-checklist.md for integration guide.
 */
export class MockPaymentProvider implements PaymentProvider {
  private charges = new Map<string, ChargeResponse>();

  async createCustomer(req: CreateCustomerRequest): Promise<CreateCustomerResponse> {
    return {
      provider_customer_id: `mock_cus_${req.user_id}_${Date.now()}`,
    };
  }

  async tokenizeCard(req: TokenizeCardRequest): Promise<TokenizeCardResponse> {
    const firstDigit = req.card_number[0];
    let brand: CardBrand = 'OTHER';
    if (firstDigit === '4') brand = 'VISA';
    else if (firstDigit === '5') brand = 'MASTERCARD';
    else if (firstDigit === '3') brand = 'AMEX';

    const lastFour = req.card_number.slice(-4);

    return {
      provider_token: `mock_tok_${lastFour}_${Date.now()}`,
      brand,
      last_four: lastFour,
      expiry_month: req.expiry_month,
      expiry_year: req.expiry_year,
    };
  }

  async chargePaymentMethod(req: ChargeRequest): Promise<ChargeResponse> {
    // Simulate failures
    if (req.amount % 100 === 99) {
      const response: ChargeResponse = {
        provider_charge_id: `mock_ch_fail_${req.idempotency_key}`,
        status: 'FAILED',
        failure_reason: 'INSUFFICIENT_FUNDS' as ChargeFailureReason,
      };
      this.charges.set(response.provider_charge_id, response);
      return response;
    }

    if (req.provider_token.includes('expired')) {
      const response: ChargeResponse = {
        provider_charge_id: `mock_ch_fail_${req.idempotency_key}`,
        status: 'FAILED',
        failure_reason: 'CARD_EXPIRED' as ChargeFailureReason,
      };
      this.charges.set(response.provider_charge_id, response);
      return response;
    }

    const response: ChargeResponse = {
      provider_charge_id: `mock_ch_${req.idempotency_key}`,
      status: 'SUCCESS',
    };
    this.charges.set(response.provider_charge_id, response);
    return response;
  }

  async refundCharge(req: RefundRequest): Promise<RefundResponse> {
    return {
      provider_refund_id: `mock_ref_${req.provider_charge_id}_${Date.now()}`,
      status: 'SUCCESS',
    };
  }

  async getChargeStatus(providerChargeId: string): Promise<ChargeResponse> {
    const charge = this.charges.get(providerChargeId);
    if (!charge) {
      return {
        provider_charge_id: providerChargeId,
        status: 'FAILED',
        failure_reason: 'UNKNOWN' as ChargeFailureReason,
      };
    }
    return charge;
  }

  async processWebhook(
    _payload: unknown,
    _signature: string,
  ): Promise<{ event_type: string; data: unknown }> {
    return {
      event_type: 'mock_event',
      data: _payload,
    };
  }

  async removePaymentMethod(_providerToken: string): Promise<void> {
    // No-op for mock
  }
}
