import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { getRentalPaymentsContract, TenantPermission } from '@repo/api-contracts';

import { AUTH_ACTOR_TYPES, AuthUser } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { TenantUserSessionGuard } from 'src/modules/tenant-management/auth/shared/session/tenant-user-session.guard';
import { RequireAnyPermission } from 'src/modules/tenant-management/authorization/tenant-authorization.decorators';

import { paymentProblem } from '../../payment-tracking.http-errors';
import type { GetRentalPaymentsResult } from './get-rental-payments.handler';
import { GetRentalPaymentsQuery } from './get-rental-payments.query';
import { GetRentalPaymentsParamsDto } from './get-rental-payments.request.dto';
import type { GetRentalPaymentsResponseDto } from './get-rental-payments.response.dto';

@Controller()
export class GetRentalPaymentsHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(getRentalPaymentsContract.path)
  @RequireAnyPermission(TenantPermission.PaymentsRead, TenantPermission.PaymentsManage)
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_USER)
  @UseGuards(SessionAuthGuard, TenantUserSessionGuard)
  async get(
    @Param() { rentalId }: GetRentalPaymentsParamsDto,
    @CurrentUser() user: AuthUser,
  ): Promise<GetRentalPaymentsResponseDto> {
    const result = await this.queryBus.execute<GetRentalPaymentsQuery, GetRentalPaymentsResult>(
      new GetRentalPaymentsQuery(user.tenantId, rentalId),
    );
    if (result.isErr()) throw paymentProblem(result.error);
    return result.value;
  }
}
