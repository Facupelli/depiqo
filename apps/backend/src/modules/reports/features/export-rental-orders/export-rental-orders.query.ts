export class ExportRentalOrdersQuery {
  constructor(
    public readonly tenantId: string,
    public readonly year: number,
    public readonly month: number,
    public readonly branchId?: string,
  ) {}
}
