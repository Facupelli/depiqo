import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { GetStorefrontCustomerRentalsResponseDto } from '@repo/api-contracts';

import { PrismaService } from 'src/core/database/prisma.service';
import { Prisma } from 'src/generated/prisma/client';
import { V2RentalStatus } from 'src/generated/prisma/enums';
import { BranchFacts } from 'src/modules/tenant-management/public-api/branch-facts.public-api';

import { toCustomerRentalState, visibleCustomerRentals } from '../../application/customer-rental-visibility';
import { GetStorefrontCustomerRentalsQuery } from './get-storefront-customer-rentals.query';

const SELECTION_PREVIEW_SIZE = 3;

@QueryHandler(GetStorefrontCustomerRentalsQuery)
export class GetStorefrontCustomerRentalsHandler implements IQueryHandler<
  GetStorefrontCustomerRentalsQuery,
  GetStorefrontCustomerRentalsResponseDto
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly branchFacts: BranchFacts,
  ) {}

  async execute(query: GetStorefrontCustomerRentalsQuery): Promise<GetStorefrontCustomerRentalsResponseDto> {
    const { tenantId, customerId, view, page, pageSize } = query;
    const now = new Date();
    const where = visibleCustomerRentals(tenantId, customerId);
    const orderBy: Prisma.V2RentalOrderByWithRelationInput[] = [];

    if (view === 'CURRENT_AND_UPCOMING') {
      where.status = V2RentalStatus.CONFIRMED;
      where.periodEnd = { gt: now };
      orderBy.push({ periodStart: 'asc' });
    } else {
      where.AND = {
        OR: [
          { status: V2RentalStatus.CONFIRMED, periodEnd: { lte: now } },
          { status: { in: [V2RentalStatus.COMPLETED, V2RentalStatus.CANCELLED] } },
        ],
      };
      orderBy.push({ periodEnd: 'desc' });
    }
    orderBy.push({ rentalNumber: 'asc' });

    const activeSelections = { tenantId, removedAt: null };
    const [rows, total] = await this.prisma.client.$transaction(
      [
        this.prisma.client.v2Rental.findMany({
          where,
          orderBy,
          skip: (page - 1) * pageSize,
          take: pageSize,
          select: {
            id: true,
            rentalNumber: true,
            status: true,
            fulfillmentMethod: true,
            periodStart: true,
            periodEnd: true,
            branchId: true,
            selections: {
              where: activeSelections,
              orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
              take: SELECTION_PREVIEW_SIZE,
              select: { rentableItemNameSnapshot: true, quantity: true },
            },
            _count: { select: { selections: { where: activeSelections } } },
          },
        }),
        this.prisma.client.v2Rental.count({ where }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );

    const branchResult = await this.branchFacts.getBranchFactsBatch({
      tenantId,
      branchIds: rows.map((row) => row.branchId),
    });
    if (branchResult.isErr()) {
      throw new Error(branchResult.error.message, { cause: branchResult.error });
    }
    const branchesById = new Map(branchResult.value.map((branch) => [branch.branchId, branch]));

    return {
      data: rows.map((row) => {
        const branch = branchesById.get(row.branchId);
        if (!branch) {
          throw new Error('Missing branch facts for a customer rental.');
        }

        return {
          id: row.id,
          rentalNumber: row.rentalNumber,
          state: toCustomerRentalState(row.status, row.periodStart, row.periodEnd, now),
          fulfillmentMethod: row.fulfillmentMethod,
          pickupAt: row.periodStart.toISOString(),
          returnAt: row.periodEnd.toISOString(),
          branch: { name: branch.displayName, timezone: branch.effectiveTimezone },
          selections: row.selections.map((selection) => ({
            name: selection.rentableItemNameSnapshot,
            quantity: selection.quantity,
          })),
          remainingSelectionCount: row._count.selections - row.selections.length,
        };
      }),
      total,
      page,
      pageSize,
    };
  }
}
