export class GetCustomerRentalContractsQuery {
  constructor(
    public readonly tenantId: string,
    public readonly customerId: string,
    public readonly rentalId: string,
  ) {}
}

export class GetCustomerRentalSignedPdfQuery {
  constructor(
    public readonly tenantId: string,
    public readonly customerId: string,
    public readonly rentalId: string,
    public readonly versionId: string,
  ) {}
}
