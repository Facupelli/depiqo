import { type GetPendingCustomerOnboardingCountResponseDto, TenantPermission } from '@repo/api-contracts';
import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';

import { AuthUser } from '../../auth/shared/auth.types';
import { RequirePermission } from '../../authorization/tenant-authorization.decorators';
import { CurrentUser } from '../../auth/shared/current-user/current-user.decorator';
import type { GetPendingCustomerOnboardingCountResult } from './get-pending-customer-onboarding-count.handler';
import { GetPendingCustomerOnboardingCountQuery } from './get-pending-customer-onboarding-count.query';

@Controller('tenant-management/rental-customers/onboarding')
export class GetPendingCustomerOnboardingCountHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('pending-count')
  @RequirePermission(TenantPermission.CustomersOnboardingManage)
  async getPendingCustomerOnboardingCount(
    @CurrentUser() user: AuthUser,
  ): Promise<GetPendingCustomerOnboardingCountResponseDto> {
    return this.queryBus.execute<GetPendingCustomerOnboardingCountQuery, GetPendingCustomerOnboardingCountResult>(
      new GetPendingCustomerOnboardingCountQuery(user.tenantId),
    );
  }
}
