import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PaymentAmountSchema } from '@repo/api-contracts';
import { err, ok, type Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import { instantToLocalDate, localDateToPrismaDate, prismaDateToLocalDate } from 'src/core/temporal/local-date';
import { BranchFacts } from 'src/modules/tenant-management/public-api/branch-facts.public-api';

import {
  RentalPaymentContextService,
  type RentalPaymentContextError,
} from '../../application/rental-payment-context.service';
import { RegisterPaymentCommand } from './register-payment.command';

export type RegisterPaymentResult = Result<
  { id: string },
  | RentalPaymentContextError
  | 'payments.rental_not_confirmed'
  | 'payments.currency_changed'
  | 'payments.invalid_amount'
  | 'payments.invalid_receipt_date'
  | 'payments.registration_conflict'
>;

@CommandHandler(RegisterPaymentCommand)
export class RegisterPaymentHandler implements ICommandHandler<RegisterPaymentCommand, RegisterPaymentResult> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly context: RentalPaymentContextService,
    private readonly branches: BranchFacts,
  ) {}

  async execute({ props }: RegisterPaymentCommand): Promise<RegisterPaymentResult> {
    const { id, tenantId, tenantUserId, rentalId, currency, amount, receivedOn, note } = props;
    if (!PaymentAmountSchema.safeParse(amount).success) return err('payments.invalid_amount');
    const rental = await this.context.get({ tenantId, rentalId });
    if (rental.isErr()) return err(rental.error);
    if (rental.value.kind === 'not-confirmed') return err('payments.rental_not_confirmed');
    if (rental.value.currency !== currency) return err('payments.currency_changed');

    const branch = await this.branches.getBranchFacts({ tenantId, branchId: rental.value.branchId });
    if (branch.isErr()) throw new Error(branch.error.message);
    const now = new Date();
    if (receivedOn > instantToLocalDate(now, branch.value.effectiveTimezone)) {
      return err('payments.invalid_receipt_date');
    }

    const payments = this.prisma.client.v2PaymentRegistration;
    const created = await payments.createMany({
      data: {
        id,
        tenantId,
        rentalId,
        amount,
        currency,
        receivedOn: localDateToPrismaDate(receivedOn),
        note,
        createdAt: now,
        createdByTenantUserId: tenantUserId,
      },
      skipDuplicates: true,
    });
    if (created.count === 1) return ok({ id });

    const existing = await payments.findUnique({
      where: { tenantId_id: { tenantId, id }, rentalId, createdByTenantUserId: tenantUserId },
      select: { amount: true, currency: true, receivedOn: true, note: true },
    });
    if (
      existing?.currency === currency &&
      existing.amount.equals(amount) &&
      prismaDateToLocalDate(existing.receivedOn) === receivedOn &&
      existing.note === note
    ) {
      return ok({ id });
    }
    return err('payments.registration_conflict');
  }
}
