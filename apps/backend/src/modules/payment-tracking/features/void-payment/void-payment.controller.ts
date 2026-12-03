import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { TenantPermission, voidPaymentContract } from '@repo/api-contracts';

import { AUTH_ACTOR_TYPES, AuthUser } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { TenantUserSessionGuard } from 'src/modules/tenant-management/auth/shared/session/tenant-user-session.guard';
import { RequirePermission } from 'src/modules/tenant-management/authorization/tenant-authorization.decorators';

import { paymentProblem } from '../../payment-tracking.http-errors';
import { VoidPaymentCommand } from './void-payment.command';
import type { VoidPaymentResult } from './void-payment.handler';
import { VoidPaymentParamsDto, VoidPaymentRequestDto } from './void-payment.request.dto';

@Controller()
export class VoidPaymentHttpController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post(voidPaymentContract.path)
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission(TenantPermission.PaymentsManage)
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_USER)
  @UseGuards(SessionAuthGuard, TenantUserSessionGuard)
  async voidPayment(
    @Param() { rentalId, paymentId }: VoidPaymentParamsDto,
    @Body() { reason }: VoidPaymentRequestDto,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    const result = await this.commandBus.execute<VoidPaymentCommand, VoidPaymentResult>(
      new VoidPaymentCommand({ tenantId: user.tenantId, tenantUserId: user.id, rentalId, paymentId, reason }),
    );
    if (result.isErr()) throw paymentProblem(result.error);
  }
}
