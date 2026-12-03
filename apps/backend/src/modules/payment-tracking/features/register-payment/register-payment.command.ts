import type { LocalDate } from '@repo/api-contracts';

export class RegisterPaymentCommand {
  constructor(
    public readonly props: {
      id: string;
      tenantId: string;
      tenantUserId: string;
      rentalId: string;
      amount: string;
      currency: string;
      receivedOn: LocalDate;
      note: string | null;
    },
  ) {}
}
