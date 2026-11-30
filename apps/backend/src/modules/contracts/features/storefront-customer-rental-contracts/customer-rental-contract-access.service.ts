import { Injectable } from '@nestjs/common';

import { RentalLifecycleFacts } from 'src/modules/rental-commitment/public-api/rental-lifecycle-facts.public-api';

@Injectable()
export class CustomerRentalContractAccess {
  constructor(private readonly rentalLifecycle: RentalLifecycleFacts) {}

  async canRead({
    tenantId,
    customerId,
    rentalId,
  }: {
    tenantId: string;
    customerId: string;
    rentalId: string;
  }): Promise<boolean> {
    const rental = await this.rentalLifecycle.getRentalLifecycleFacts({ tenantId, rentalId });
    if (rental.isErr() || rental.value.rentalCustomerId !== customerId) return false;
    return rental.value.status === 'CONFIRMED' || rental.value.status === 'COMPLETED';
  }
}
