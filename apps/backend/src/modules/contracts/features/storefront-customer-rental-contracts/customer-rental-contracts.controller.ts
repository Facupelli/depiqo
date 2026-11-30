import { pipeline } from 'node:stream/promises';

import { Controller, Get, Header, HttpStatus, Param, Query, Res, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import {
  GetStorefrontCustomerRentalContractsResponseDto,
  getStorefrontCustomerRentalContractsContract,
  getStorefrontCustomerRentalSignedPdfContract,
} from '@repo/api-contracts';
import type { Response } from 'express';
import { createZodDto } from 'nestjs-zod';

import { createProblemDetails, createProblemType, ProblemException } from 'src/core/problem-details';
import { AUTH_ACTOR_TYPES, AuthCustomer } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { StorefrontTenantCustomerSessionGuard } from 'src/modules/tenant-management/auth/shared/session/storefront-tenant-customer-session.guard';
import { StorefrontTenantContextGuard } from 'src/modules/tenant-management/tenant-context/guards/storefront-tenant-context.guard';

import { CustomerRentalContractsResult, CustomerRentalSignedPdfResult } from './customer-rental-contracts.handler';
import { GetCustomerRentalContractsQuery, GetCustomerRentalSignedPdfQuery } from './customer-rental-contracts.query';

class CustomerRentalContractsParamsDto extends createZodDto(getStorefrontCustomerRentalContractsContract.params) {}
class CustomerRentalSignedPdfParamsDto extends createZodDto(getStorefrontCustomerRentalSignedPdfContract.params) {}
class CustomerRentalSignedPdfQueryDto extends createZodDto(getStorefrontCustomerRentalSignedPdfContract.query) {}

@Controller('storefront/contracts/rentals/:rentalId')
export class GetCustomerRentalContractsHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_CUSTOMER)
  @UseGuards(StorefrontTenantContextGuard, SessionAuthGuard, StorefrontTenantCustomerSessionGuard)
  async getContracts(
    @Param() params: CustomerRentalContractsParamsDto,
    @CurrentUser() user: AuthCustomer,
  ): Promise<GetStorefrontCustomerRentalContractsResponseDto> {
    const result = await this.queryBus.execute<GetCustomerRentalContractsQuery, CustomerRentalContractsResult>(
      new GetCustomerRentalContractsQuery(user.tenantId, user.id, params.rentalId),
    );
    if (result.isErr()) throw contractNotFound();
    return result.value;
  }
}

@Controller('storefront/contracts/rentals/:rentalId/signed/:versionId')
export class GetCustomerRentalSignedPdfHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_CUSTOMER)
  @UseGuards(StorefrontTenantContextGuard, SessionAuthGuard, StorefrontTenantCustomerSessionGuard)
  async getSignedPdf(
    @Param() params: CustomerRentalSignedPdfParamsDto,
    @Query() query: CustomerRentalSignedPdfQueryDto,
    @CurrentUser() user: AuthCustomer,
    @Res() response: Response,
  ): Promise<void> {
    response.set('Cache-Control', 'private, no-store');
    const result = await this.queryBus.execute<GetCustomerRentalSignedPdfQuery, CustomerRentalSignedPdfResult>(
      new GetCustomerRentalSignedPdfQuery(user.tenantId, user.id, params.rentalId, params.versionId),
    );
    if (result.isErr()) throw contractNotFound();
    response.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${query.disposition}; filename="contrato-alquiler.pdf"`,
      'Content-Length': result.value.byteSize.toString(),
      'X-Content-Type-Options': 'nosniff',
    });
    await pipeline(result.value.stream, response);
  }
}

function contractNotFound(): ProblemException {
  return ProblemException.from({
    problemDetails: createProblemDetails({
      type: createProblemType('contracts/customer-rental-contract-not-found'),
      title: 'Rental contract not found',
      status: HttpStatus.NOT_FOUND,
      detail: 'No rental contract was found for this request.',
    }),
  });
}
