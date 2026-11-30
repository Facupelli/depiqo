export class GetStorefrontCustomerRentalDetailQuery {
  constructor(
    public readonly tenantId: string,
    public readonly customerId: string,
    public readonly rentalId: string,
  ) {}
}
