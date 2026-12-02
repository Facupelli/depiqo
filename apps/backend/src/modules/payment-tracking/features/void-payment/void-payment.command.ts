export class VoidPaymentCommand {
  constructor(
    public readonly props: {
      tenantId: string;
      tenantUserId: string;
      rentalId: string;
      paymentId: string;
      reason: string;
    },
  ) {}
}
