import { Controller, Get, Header, HttpStatus, Param, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import {
  GetStorefrontCustomerRentalDetailResponseDto,
  StorefrontCustomerRentalParamsSchema,
} from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

import { createProblemDetails, createProblemType, ProblemException } from 'src/core/problem-details';
import { AUTH_ACTOR_TYPES, AuthCustomer } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { StorefrontTenantCustomerSessionGuard } from 'src/modules/tenant-management/auth/shared/session/storefront-tenant-customer-session.guard';
import { StorefrontTenantContextGuard } from 'src/modules/tenant-management/tenant-context/guards/storefront-tenant-context.guard';

import { CustomerRentalDetailResult } from './get-storefront-customer-rental-detail.handler';
import { GetStorefrontCustomerRentalDetailQuery } from './get-storefront-customer-rental-detail.query';

class StorefrontCustomerRentalDetailParamsDto extends createZodDto(StorefrontCustomerRentalParamsSchema) {}

@Controller('storefront/rental-commitment/rentals/:rentalId')
export class GetStorefrontCustomerRentalDetailHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_CUSTOMER)
  @UseGuards(StorefrontTenantContextGuard, SessionAuthGuard, StorefrontTenantCustomerSessionGuard)
  async getDetail(
    @Param() params: StorefrontCustomerRentalDetailParamsDto,
    @CurrentUser() user: AuthCustomer,
  ): Promise<GetStorefrontCustomerRentalDetailResponseDto> {
    const result = await this.queryBus.execute<GetStorefrontCustomerRentalDetailQuery, CustomerRentalDetailResult>(
      new GetStorefrontCustomerRentalDetailQuery(user.tenantId, user.id, params.rentalId),
    );
    if (result.isErr()) {
      throw ProblemException.from({
        problemDetails: createProblemDetails({
          type: createProblemType('rental-commitment/rental-not-found'),
          title: 'Rental not found',
          status: HttpStatus.NOT_FOUND,
          detail: 'No rental was found for this request.',
        }),
      });
    }
    return result.value;
  }
}
