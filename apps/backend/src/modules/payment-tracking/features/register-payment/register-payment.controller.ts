import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { registerPaymentContract, TenantPermission } from '@repo/api-contracts';

import { AUTH_ACTOR_TYPES, AuthUser } from 'src/modules/tenant-management/auth/shared/auth.types';
import { CurrentUser } from 'src/modules/tenant-management/auth/shared/current-user/current-user.decorator';
import { AllowAuthActors } from 'src/modules/tenant-management/auth/shared/session/auth-actor-access.decorator';
import { SessionAuthGuard } from 'src/modules/tenant-management/auth/shared/session/session-auth.guard';
import { TenantUserSessionGuard } from 'src/modules/tenant-management/auth/shared/session/tenant-user-session.guard';
import { RequirePermission } from 'src/modules/tenant-management/authorization/tenant-authorization.decorators';

import { paymentProblem } from '../../payment-tracking.http-errors';
import { RegisterPaymentCommand } from './register-payment.command';
import type { RegisterPaymentResult } from './register-payment.handler';
import { RegisterPaymentParamsDto, RegisterPaymentRequestDto } from './register-payment.request.dto';
import type { RegisterPaymentResponseDto } from './register-payment.response.dto';

@Controller()
export class RegisterPaymentHttpController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post(registerPaymentContract.path)
  @RequirePermission(TenantPermission.PaymentsManage)
  @AllowAuthActors(AUTH_ACTOR_TYPES.TENANT_USER)
  @UseGuards(SessionAuthGuard, TenantUserSessionGuard)
  async register(
    @Param() { rentalId }: RegisterPaymentParamsDto,
    @Body() dto: RegisterPaymentRequestDto,
    @CurrentUser() user: AuthUser,
  ): Promise<RegisterPaymentResponseDto> {
    const result = await this.commandBus.execute<RegisterPaymentCommand, RegisterPaymentResult>(
      new RegisterPaymentCommand({
        tenantId: user.tenantId,
        tenantUserId: user.id,
        rentalId,
        id: dto.id,
        amount: dto.amount,
        currency: dto.currency,
        receivedOn: dto.receivedOn,
        note: dto.note || null,
      }),
    );
    if (result.isErr()) throw paymentProblem(result.error);
    return result.value;
  }
}
