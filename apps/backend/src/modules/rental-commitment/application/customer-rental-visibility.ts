import type { StorefrontCustomerRentalStateDto } from '@repo/api-contracts';

import type { Prisma } from 'src/generated/prisma/client';
import { V2RentalStatus } from 'src/generated/prisma/enums';

export function visibleCustomerRentals(tenantId: string, customerId: string): Prisma.V2RentalWhereInput {
  return {
    tenantId,
    customerId,
    OR: [
      { status: { in: [V2RentalStatus.CONFIRMED, V2RentalStatus.COMPLETED] } },
      { status: V2RentalStatus.CANCELLED, confirmedAt: { not: null } },
    ],
  };
}

export function toCustomerRentalState(
  status: V2RentalStatus,
  periodStart: Date,
  periodEnd: Date,
  now: Date,
): StorefrontCustomerRentalStateDto {
  switch (status) {
    case V2RentalStatus.COMPLETED:
      return 'COMPLETED';
    case V2RentalStatus.CANCELLED:
      return 'CANCELLED';
    case V2RentalStatus.CONFIRMED:
      if (periodEnd <= now) return 'PAST';
      return periodStart <= now ? 'CURRENT' : 'UPCOMING';
    default:
      throw new Error('Unexpected lifecycle status for a customer rental.');
  }
}
