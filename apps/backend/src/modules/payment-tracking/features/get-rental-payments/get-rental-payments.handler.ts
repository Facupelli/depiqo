import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { RentalPaymentsDto } from '@repo/api-contracts';
import Decimal from 'decimal.js';
import { err, ok, type Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import { prismaDateToLocalDate } from 'src/core/temporal/local-date';

import {
  RentalPaymentContextService,
  type RentalPaymentContextError,
} from '../../application/rental-payment-context.service';
import { deriveRentalPaymentBalance } from '../../public-api/rental-payment-balance';
import { GetRentalPaymentsQuery } from './get-rental-payments.query';

const PaymentDecimal = Decimal.clone({ precision: 40 });

export type GetRentalPaymentsResult = Result<RentalPaymentsDto, RentalPaymentContextError>;

@QueryHandler(GetRentalPaymentsQuery)
export class GetRentalPaymentsHandler implements IQueryHandler<GetRentalPaymentsQuery, GetRentalPaymentsResult> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly context: RentalPaymentContextService,
  ) {}

  async execute({ tenantId, rentalId }: GetRentalPaymentsQuery): Promise<GetRentalPaymentsResult> {
    const context = await this.context.get({ tenantId, rentalId });
    if (context.isErr()) return err(context.error);
    const rental = context.value;
    if (rental.kind === 'not-confirmed') return ok<RentalPaymentsDto>(rental);

    const rows = await this.prisma.client.v2PaymentRegistration.findMany({
      where: { tenantId, rentalId },
      orderBy: [{ receivedOn: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true, amount: true, receivedOn: true, currency: true, note: true, voidReason: true },
    });
    let recorded = new PaymentDecimal(0);
    const payments = rows.map((row) => {
      if (row.currency !== rental.currency)
        throw new Error('Payment currency does not match the accepted rental currency.');
      if (row.voidReason === null) recorded = recorded.plus(row.amount.toFixed());
      return {
        id: row.id,
        amount: row.amount.toFixed(),
        receivedOn: prismaDateToLocalDate(row.receivedOn),
        note: row.note,
        voidReason: row.voidReason,
      };
    });

    const recordedTotal = recorded.toFixed();
    return ok<RentalPaymentsDto>({
      kind: 'confirmed',
      currency: rental.currency,
      recordedTotal,
      balance: rental.cancelled ? null : deriveRentalPaymentBalance(rental.acceptedTotal, recordedTotal),
      payments,
    });
  }
}
