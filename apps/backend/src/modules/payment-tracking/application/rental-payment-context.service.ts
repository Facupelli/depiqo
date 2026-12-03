import { Injectable } from '@nestjs/common';
import { err, ok, type Result } from 'neverthrow';

import { AcceptedRentalPricingFacts } from 'src/modules/rental-commitment/public-api/accepted-rental-pricing-facts.public-api';
import { RentalLifecycleFacts } from 'src/modules/rental-commitment/public-api/rental-lifecycle-facts.public-api';

export interface RentalPaymentScope {
  tenantId: string;
  rentalId: string;
}

type RentalPaymentContext =
  | { kind: 'not-confirmed' }
  | { kind: 'confirmed'; currency: string; acceptedTotal: string; cancelled: boolean; branchId: string };

export type RentalPaymentContextError = 'payments.rental_not_found' | 'payments.rental_amount_unavailable';

@Injectable()
export class RentalPaymentContextService {
  constructor(
    private readonly lifecycleFacts: RentalLifecycleFacts,
    private readonly pricingFacts: AcceptedRentalPricingFacts,
  ) {}

  async get(scope: RentalPaymentScope): Promise<Result<RentalPaymentContext, RentalPaymentContextError>> {
    const lifecycle = await this.lifecycleFacts.getRentalLifecycleFacts(scope);
    if (lifecycle.isErr()) return err('payments.rental_not_found');
    if (!lifecycle.value.confirmedAt) return ok({ kind: 'not-confirmed' });

    const pricing = await this.pricingFacts.getAcceptedRentalPricingFacts(scope);
    if (pricing.isErr()) {
      return err(
        pricing.error.code === 'RentalNotFound' ? 'payments.rental_not_found' : 'payments.rental_amount_unavailable',
      );
    }
    if (pricing.value.acceptedCustomerTotal === null) return err('payments.rental_amount_unavailable');

    return ok({
      kind: 'confirmed',
      currency: pricing.value.total.currency,
      acceptedTotal: pricing.value.acceptedCustomerTotal,
      cancelled: lifecycle.value.status === 'CANCELLED',
      branchId: lifecycle.value.branchId,
    });
  }
}
