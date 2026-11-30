import type { StorefrontCustomerRentalsViewDto } from '@repo/api-contracts';

export class GetStorefrontCustomerRentalsQuery {
  constructor(
    public readonly tenantId: string,
    public readonly customerId: string,
    public readonly view: StorefrontCustomerRentalsViewDto,
    public readonly page: number,
    public readonly pageSize: number,
  ) {}
}
