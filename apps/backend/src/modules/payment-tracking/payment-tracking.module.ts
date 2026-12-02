import { Module } from '@nestjs/common';

import { RentalCommitmentModule } from '../rental-commitment/rental-commitment.module';
import { TenantManagementModule } from '../tenant-management/tenant-management.module';
import { RentalPaymentContextService } from './application/rental-payment-context.service';
import { GetRentalPaymentsHttpController } from './features/get-rental-payments/get-rental-payments.controller';
import { GetRentalPaymentsHandler } from './features/get-rental-payments/get-rental-payments.handler';
import { RegisterPaymentHttpController } from './features/register-payment/register-payment.controller';
import { RegisterPaymentHandler } from './features/register-payment/register-payment.handler';
import { VoidPaymentHttpController } from './features/void-payment/void-payment.controller';
import { VoidPaymentHandler } from './features/void-payment/void-payment.handler';

@Module({
  imports: [RentalCommitmentModule, TenantManagementModule],
  controllers: [GetRentalPaymentsHttpController, RegisterPaymentHttpController, VoidPaymentHttpController],
  providers: [RentalPaymentContextService, GetRentalPaymentsHandler, RegisterPaymentHandler, VoidPaymentHandler],
})
export class PaymentTrackingModule {}
