import { Module } from '@nestjs/common';

import { TenantManagementModule } from '../tenant-management/tenant-management.module';
import { ExportRentalOrdersHttpController } from './features/export-rental-orders/export-rental-orders.controller';
import { ExportRentalOrdersHandler } from './features/export-rental-orders/export-rental-orders.handler';
import { GetEquipmentReservationsReportHttpController } from './features/get-equipment-reservations-report/get-equipment-reservations-report.controller';
import { GetEquipmentReservationsReportHandler } from './features/get-equipment-reservations-report/get-equipment-reservations-report.handler';
import { GetRentalOrdersReportHttpController } from './features/get-rental-orders-report/get-rental-orders-report.controller';
import { GetRentalOrdersReportHandler } from './features/get-rental-orders-report/get-rental-orders-report.handler';

@Module({
  imports: [TenantManagementModule],
  controllers: [
    GetRentalOrdersReportHttpController,
    GetEquipmentReservationsReportHttpController,
    ExportRentalOrdersHttpController,
  ],
  providers: [GetRentalOrdersReportHandler, GetEquipmentReservationsReportHandler, ExportRentalOrdersHandler],
})
export class ReportsModule {}
