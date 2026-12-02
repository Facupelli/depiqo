import type { RentalPaymentsDto } from '@repo/api-contracts';
import Decimal from 'decimal.js';

const PaymentDecimal = Decimal.clone({ precision: 40 });

type ConfirmedRentalPayments = Extract<RentalPaymentsDto, { kind: 'confirmed' }>;

export function deriveRentalPaymentBalance(
  acceptedTotal: string,
  recordedTotal: string,
): NonNullable<ConfirmedRentalPayments['balance']> {
  const total = new PaymentDecimal(acceptedTotal);
  const recorded = new PaymentDecimal(recordedTotal);
  const difference = total.minus(recorded);
  if (difference.isZero()) return { status: total.isZero() ? 'nothing-due' : 'paid' };
  if (difference.isNegative()) return { status: 'overpaid', excess: difference.abs().toFixed() };
  return { status: recorded.isZero() ? 'unpaid' : 'partially-paid', remaining: difference.toFixed() };
}
