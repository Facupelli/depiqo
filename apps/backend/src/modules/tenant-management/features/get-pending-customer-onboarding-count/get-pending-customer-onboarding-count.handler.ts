import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { PrismaService } from 'src/core/database/prisma.service';

import { GetPendingCustomerOnboardingCountQuery } from './get-pending-customer-onboarding-count.query';

export interface GetPendingCustomerOnboardingCountResult {
  count: number;
}

@QueryHandler(GetPendingCustomerOnboardingCountQuery)
export class GetPendingCustomerOnboardingCountHandler implements IQueryHandler<
  GetPendingCustomerOnboardingCountQuery,
  GetPendingCustomerOnboardingCountResult
> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetPendingCustomerOnboardingCountQuery): Promise<GetPendingCustomerOnboardingCountResult> {
    const count = await this.prisma.client.v2RentalCustomer.count({
      where: {
        tenantId: query.tenantId,
        deletedAt: null,
        onboardingStatus: 'PENDING',
      },
    });

    return { count };
  }
}
