import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { err, ok, type Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';

import { VoidPaymentCommand } from './void-payment.command';

export type VoidPaymentResult = Result<void, 'payments.payment_not_found'>;

@CommandHandler(VoidPaymentCommand)
export class VoidPaymentHandler implements ICommandHandler<VoidPaymentCommand, VoidPaymentResult> {
  constructor(private readonly prisma: PrismaService) {}

  async execute({ props }: VoidPaymentCommand): Promise<VoidPaymentResult> {
    const { tenantId, tenantUserId, rentalId, paymentId, reason } = props;
    const where = { tenantId, rentalId, id: paymentId };
    const payments = this.prisma.client.v2PaymentRegistration;
    const updated = await payments.updateMany({
      where: { ...where, voidedAt: null },
      data: { voidedAt: new Date(), voidedByTenantUserId: tenantUserId, voidReason: reason },
    });
    if (updated.count === 1) return ok(undefined);

    const alreadyVoided = await payments.findFirst({
      where: { ...where, voidedAt: { not: null } },
      select: { id: true },
    });
    if (alreadyVoided) return ok(undefined);
    return err('payments.payment_not_found');
  }
}
