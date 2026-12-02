import { Controller, Get, Header, HttpStatus, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import {
  exportRentalOrdersContract,
  getRentalOrdersCsvFilename,
  RentalOrdersCsvContentType,
  TenantPermission,
} from '@repo/api-contracts';

import { createProblemDetails, createProblemType, ProblemException } from 'src/core/problem-details';
import { RequireAllPermissions } from 'src/modules/tenant-management/authorization/tenant-authorization.decorators';
import { AUTH_ACTOR_TYPES, type AuthUser } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { TenantUserSessionGuard } from 'src/modules/tenant-management/auth/shared/session/tenant-user-session.guard';

import { RENTAL_EXPORT_ROW_LIMIT, type ExportRentalOrdersResult } from './export-rental-orders.handler';
import { ExportRentalOrdersQuery } from './export-rental-orders.query';
import { ExportRentalOrdersRequestDto } from './export-rental-orders.request.dto';
import { serializeRentalOrdersCsv } from './rental-orders.csv';

@Controller(exportRentalOrdersContract.path)
export class ExportRentalOrdersHttpController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequireAllPermissions(TenantPermission.ReportsRentalsRead, TenantPermission.ReportsRentalsExport)
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_USER)
  @UseGuards(SessionAuthGuard, TenantUserSessionGuard)
  async download(@Query() dto: ExportRentalOrdersRequestDto, @CurrentUser() user: AuthUser): Promise<StreamableFile> {
    const result = await this.queryBus.execute<ExportRentalOrdersQuery, ExportRentalOrdersResult>(
      new ExportRentalOrdersQuery(user.tenantId, dto.year, dto.month, dto.branchId),
    );
    if (result.isErr()) {
      const error = result.error;
      const limitExceeded = error.code === 'reports.rentals_export_limit_exceeded';
      throw ProblemException.from({
        problemDetails: createProblemDetails({
          type: createProblemType(error.code),
          title: limitExceeded ? 'Rental export limit exceeded' : 'Tenant not found',
          status: limitExceeded ? HttpStatus.UNPROCESSABLE_ENTITY : HttpStatus.NOT_FOUND,
          detail: limitExceeded
            ? `La exportación supera el límite de ${RENTAL_EXPORT_ROW_LIMIT.toLocaleString('es-ES')} alquileres. Selecciona una sucursal para reducir el volumen.`
            : 'No se encontró el negocio actual.',
          extensions: { code: error.code },
        }),
        applicationError: error,
        cause: error.cause,
      });
    }

    return new StreamableFile(serializeRentalOrdersCsv(result.value), {
      type: RentalOrdersCsvContentType,
      disposition: `attachment; filename="${getRentalOrdersCsvFilename(dto.year, dto.month)}"`,
    });
  }
}
