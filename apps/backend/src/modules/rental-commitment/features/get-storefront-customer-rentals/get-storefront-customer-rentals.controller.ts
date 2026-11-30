import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import type { GetStorefrontCustomerRentalsResponseDto } from '@repo/api-contracts';

import { AUTH_ACTOR_TYPES, AuthCustomer } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { StorefrontTenantCustomerSessionGuard } from 'src/modules/tenant-management/auth/shared/session/storefront-tenant-customer-session.guard';
import { StorefrontTenantContextGuard } from 'src/modules/tenant-management/tenant-context/guards/storefront-tenant-context.guard';

import { GetStorefrontCustomerRentalsQuery } from './get-storefront-customer-rentals.query';
import { GetStorefrontCustomerRentalsRequestDto } from './get-storefront-customer-rentals.request.dto';

@Controller('storefront/rental-commitment/rentals')
export class GetStorefrontCustomerRentalsHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_CUSTOMER)
  @UseGuards(StorefrontTenantContextGuard, SessionAuthGuard, StorefrontTenantCustomerSessionGuard)
  async getRentals(
    @Query() dto: GetStorefrontCustomerRentalsRequestDto,
    @CurrentUser() user: AuthCustomer,
  ): Promise<GetStorefrontCustomerRentalsResponseDto> {
    return this.queryBus.execute<GetStorefrontCustomerRentalsQuery, GetStorefrontCustomerRentalsResponseDto>(
      new GetStorefrontCustomerRentalsQuery(user.tenantId, user.id, dto.view, dto.page, dto.pageSize),
    );
  }
}
