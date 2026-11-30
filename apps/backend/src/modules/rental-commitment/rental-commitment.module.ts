import { Module } from '@nestjs/common';

import { ConfirmedRentalReschedulingPreparationService } from './application/confirmed-rental-rescheduling-preparation.service';
import { ConfirmedRentalDeliveryPreparationService } from './application/confirmed-rental-delivery-preparation.service';
import { ChangeConfirmedRentalDeliveryHttpController } from './features/change-confirmed-rental-delivery/change-confirmed-rental-delivery.controller';
import { ChangeConfirmedRentalDeliveryHandler } from './features/change-confirmed-rental-delivery/change-confirmed-rental-delivery.handler';
import { PreviewConfirmedRentalPeriodHandler } from './features/reschedule-confirmed-rental-period/preview-confirmed-rental-period.handler';
import { RentalConfirmationDeliveryService } from './application/rental-confirmation-delivery.service';
import { GetRentalConfirmationSummaryHttpController } from './features/get-rental-confirmation-summary/get-rental-confirmation-summary.controller';
import { GetRentalConfirmationSummaryHandler } from './features/get-rental-confirmation-summary/get-rental-confirmation-summary.handler';

import { PreviewDraftRentalCostHttpController } from './features/preview-draft-rental-cost/preview-draft-rental-cost.controller';
import { PreviewDraftRentalCostHandler } from './features/preview-draft-rental-cost/preview-draft-rental-cost.handler';

import { AssetInventoryModule } from '../asset-inventory/asset-inventory.module';
import { CatalogModule } from '../catalog/catalog.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { PricingModule } from '../pricing/pricing.module';
import { TenantManagementModule } from '../tenant-management/tenant-management.module';
import { RentalOfferAvailabilityService } from './application/availability/rental-offer-availability.service';
import { RentalAccessoryMutations } from './application/rental-accessory-mutations';
import { ProspectiveRentalCostService } from './application/prospective-rental-cost.service';
import { RentalProposalResolver } from './application/rental-proposal-resolver.service';
import { DraftRentalDeliveryResolver } from './application/draft-rental-delivery-resolver.service';
import { RentalAssetAllocationService } from './asset-allocation/rental-asset-allocation.service';
import { AddRentalSelectionHttpController } from './features/add-rental-selection/add-rental-selection.controller';
import { AddRentalSelectionHandler } from './features/add-rental-selection/add-rental-selection.handler';
import { AssignRentalAccessoriesHttpController } from './features/assign-rental-accessories/assign-rental-accessories.controller';
import { AssignRentalAccessoriesHandler } from './features/assign-rental-accessories/assign-rental-accessories.handler';
import { RentalOperationalFactsValidatorService } from './application/rental-operational-facts-validator.service';
import { AssignCustomerToDraftRentalHttpController } from './features/assign-customer-to-draft-rental/assign-customer-to-draft-rental.controller';
import { AssignCustomerToDraftRentalHandler } from './features/assign-customer-to-draft-rental/assign-customer-to-draft-rental.handler';
import { CancelRentalHttpController } from './features/cancel-rental/cancel-rental.controller';
import { CancelRentalHandler } from './features/cancel-rental/cancel-rental.handler';
import { CalculateProspectiveCartCostHttpController } from './features/calculate-prospective-cart-cost/calculate-prospective-cart-cost.controller';
import { CalculateProspectiveCartCostHandler } from './features/calculate-prospective-cart-cost/calculate-prospective-cart-cost.handler';
import { ChangeRentalDetailsHttpController } from './features/change-rental-details/change-rental-details.controller';
import { ChangeRentalDetailsHandler } from './features/change-rental-details/change-rental-details.handler';
import { ChangeConfirmedRentalDeliveryAgreementHttpController } from './features/change-confirmed-rental-delivery-agreement/change-confirmed-rental-delivery-agreement.controller';
import { ChangeConfirmedRentalDeliveryAgreementHandler } from './features/change-confirmed-rental-delivery-agreement/change-confirmed-rental-delivery-agreement.handler';
import { ChangeRentalSelectionQuantityHttpController } from './features/change-rental-selection-quantity/change-rental-selection-quantity.controller';
import { ChangeRentalSelectionQuantityHandler } from './features/change-rental-selection-quantity/change-rental-selection-quantity.handler';
import { ConfirmRentalHttpController } from './features/confirm-rental/confirm-rental.controller';
import { ConfirmRentalHandler } from './features/confirm-rental/confirm-rental.handler';
import { CreateConfirmedRentalHttpController } from './features/create-confirmed-rental/create-confirmed-rental.controller';
import { CreateConfirmedRentalService } from './features/create-confirmed-rental/create-confirmed-rental.handler';
import { CreateDraftRentalHttpController } from './features/create-draft-rental/create-draft-rental.controller';
import { CreateDraftRentalService } from './features/create-draft-rental/create-draft-rental.service';
import { UpdateDraftRentalHttpController } from './features/update-draft-rental/update-draft-rental.controller';
import { UpdateDraftRentalHandler } from './features/update-draft-rental/update-draft-rental.handler';
import { GetRentalAccessoryDefaultsHttpController } from './features/get-rental-accessory-defaults/get-rental-accessory-defaults.controller';
import { GetRentalAccessoryDefaultsHandler } from './features/get-rental-accessory-defaults/get-rental-accessory-defaults.handler';
import { GetReplacementAssetCandidatesHttpController } from './features/get-replacement-asset-candidates/get-replacement-asset-candidates.controller';
import { GetReplacementAssetCandidatesHandler } from './features/get-replacement-asset-candidates/get-replacement-asset-candidates.handler';
import { ReplaceConfirmedRentalAssetHttpController } from './features/replace-confirmed-rental-asset/replace-confirmed-rental-asset.controller';
import { ReplaceConfirmedRentalAssetHandler } from './features/replace-confirmed-rental-asset/replace-confirmed-rental-asset.handler';
import { ReplaceRentalDemandLineAccessoriesHttpController } from './features/replace-rental-demand-line-accessories/replace-rental-demand-line-accessories.controller';
import { ReplaceRentalDemandLineAccessoriesHandler } from './features/replace-rental-demand-line-accessories/replace-rental-demand-line-accessories.handler';
import { RescheduleConfirmedRentalPeriodHttpController } from './features/reschedule-confirmed-rental-period/reschedule-confirmed-rental-period.controller';
import { RescheduleConfirmedRentalPeriodHandler } from './features/reschedule-confirmed-rental-period/reschedule-confirmed-rental-period.handler';
import { RestoreConfirmedPackageDemandLineHttpController } from './features/restore-confirmed-package-demand-line/restore-confirmed-package-demand-line.controller';
import { RestoreConfirmedPackageDemandLineHandler } from './features/restore-confirmed-package-demand-line/restore-confirmed-package-demand-line.handler';
import { RemoveConfirmedPackageDemandLineHttpController } from './features/remove-confirmed-package-demand-line/remove-confirmed-package-demand-line.controller';
import { RemoveConfirmedPackageDemandLineHandler } from './features/remove-confirmed-package-demand-line/remove-confirmed-package-demand-line.handler';
import { RemoveRentalSelectionHttpController } from './features/remove-rental-selection/remove-rental-selection.controller';
import { RemoveRentalSelectionHandler } from './features/remove-rental-selection/remove-rental-selection.handler';
import { GetRentalDetailHttpController } from './features/get-rental-detail/get-rental-detail.controller';
import { GetRentalDetailHandler } from './features/get-rental-detail/get-rental-detail.handler';
import { GetRentalFinancialReportHttpController } from './features/get-rental-financial-report/get-rental-financial-report.controller';
import { GetRentalFinancialReportHandler } from './features/get-rental-financial-report/get-rental-financial-report.handler';
import { GetRentalOperationsHttpController } from './features/get-rental-operations/get-rental-operations.controller';
import { GetRentalOperationsHandler } from './features/get-rental-operations/get-rental-operations.handler';
import { GetAssetAvailabilityTimelineHttpController } from './features/get-asset-availability-timeline/get-asset-availability-timeline.controller';
import { GetAssetAvailabilityTimelineHandler } from './features/get-asset-availability-timeline/get-asset-availability-timeline.handler';
import { GetRentalsCalendarHttpController } from './features/get-rentals-calendar/get-rentals-calendar.controller';
import { GetRentalsCalendarHandler } from './features/get-rentals-calendar/get-rentals-calendar.handler';
import { GetRentalsHttpController } from './features/get-rentals/get-rentals.controller';
import { GetRentalsHandler } from './features/get-rentals/get-rentals.handler';
import { GetRentalOfferAvailabilityHttpController } from './features/get-rental-offer-availability/get-rental-offer-availability.controller';
import { GetRentalOfferAvailabilityHandler } from './features/get-rental-offer-availability/get-rental-offer-availability.handler';
import { GetStorefrontBranchesHttpController } from './features/get-storefront-branches/get-storefront-branches.controller';
import { GetStorefrontBranchesHandler } from './features/get-storefront-branches/get-storefront-branches.handler';
import { GetStorefrontCustomerRentalDetailHttpController } from './features/get-storefront-customer-rental-detail/get-storefront-customer-rental-detail.controller';
import { GetStorefrontCustomerRentalDetailHandler } from './features/get-storefront-customer-rental-detail/get-storefront-customer-rental-detail.handler';
import { GetStorefrontCustomerRentalsHttpController } from './features/get-storefront-customer-rentals/get-storefront-customer-rentals.controller';
import { GetStorefrontCustomerRentalsHandler } from './features/get-storefront-customer-rentals/get-storefront-customer-rentals.handler';
import { GetStorefrontRentalOfferAvailabilityHttpController } from './features/get-storefront-rental-offer-availability/get-storefront-rental-offer-availability.controller';
import { GetStorefrontRentalOfferAvailabilityHandler } from './features/get-storefront-rental-offer-availability/get-storefront-rental-offer-availability.handler';
import {
  CancelAssetUnavailabilityHttpController,
  ListAssetUnavailabilityHttpController,
  RescheduleAssetUnavailabilityHttpController,
  ScheduleAssetUnavailabilityHttpController,
} from './features/manage-asset-unavailability/asset-unavailability.controller';
import {
  CancelAssetUnavailabilityHandler,
  ChangeAssetUnavailability,
  ListAssetUnavailabilityHandler,
  RescheduleAssetUnavailabilityHandler,
  ScheduleAssetUnavailabilityHandler,
} from './features/manage-asset-unavailability/asset-unavailability.handler';
import { RentalNumberAllocator } from './persistence/rental-number.allocator';
import { PrismaRentalRepository } from './persistence/prisma-rental.repository';
import { RentalRepository } from './persistence/rental.repository';
import { RentalOwnerSplitCalculator } from './owner-split/rental-owner-split-calculator';
import { DraftRentalFinancialFacts } from './public-api/draft-rental-financial-facts.public-api';
import { DraftRentalFinancialFactsService } from './public-api/draft-rental-financial-facts.service';
import { AcceptedRentalPricingFacts } from './public-api/accepted-rental-pricing-facts.public-api';
import { AcceptedRentalPricingFactsService } from './public-api/accepted-rental-pricing-facts.service';
import { CommittedRentalSelectionsAndDemand } from './public-api/committed-rental-selections-and-demand.public-api';
import { CommittedRentalSelectionsAndDemandService } from './public-api/committed-rental-selections-and-demand.service';
import { RentalPhysicalAssignments } from './public-api/rental-physical-assignments.public-api';
import { RentalPhysicalAssignmentsService } from './public-api/rental-physical-assignments.service';
import { RentalLifecycleFacts } from './public-api/rental-lifecycle-facts.public-api';
import { RentalLifecycleFactsService } from './public-api/rental-lifecycle-facts.service';

@Module({
  imports: [AssetInventoryModule, CatalogModule, DeliveryModule, PricingModule, TenantManagementModule],
  controllers: [
    ListAssetUnavailabilityHttpController,
    ScheduleAssetUnavailabilityHttpController,
    RescheduleAssetUnavailabilityHttpController,
    CancelAssetUnavailabilityHttpController,
    AddRentalSelectionHttpController,
    AssignRentalAccessoriesHttpController,
    AssignCustomerToDraftRentalHttpController,
    CancelRentalHttpController,
    CalculateProspectiveCartCostHttpController,
    PreviewDraftRentalCostHttpController,
    ChangeRentalDetailsHttpController,
    ChangeConfirmedRentalDeliveryAgreementHttpController,
    ChangeConfirmedRentalDeliveryHttpController,
    ChangeRentalSelectionQuantityHttpController,
    ConfirmRentalHttpController,
    GetRentalConfirmationSummaryHttpController,
    CreateConfirmedRentalHttpController,
    CreateDraftRentalHttpController,
    UpdateDraftRentalHttpController,
    GetReplacementAssetCandidatesHttpController,
    ReplaceConfirmedRentalAssetHttpController,
    ReplaceRentalDemandLineAccessoriesHttpController,
    RescheduleConfirmedRentalPeriodHttpController,
    RestoreConfirmedPackageDemandLineHttpController,
    RemoveConfirmedPackageDemandLineHttpController,
    RemoveRentalSelectionHttpController,
    GetRentalOperationsHttpController,
    GetAssetAvailabilityTimelineHttpController,
    GetRentalsCalendarHttpController,
    GetRentalDetailHttpController,
    GetRentalFinancialReportHttpController,
    GetRentalAccessoryDefaultsHttpController,
    GetRentalsHttpController,
    GetRentalOfferAvailabilityHttpController,
    GetStorefrontBranchesHttpController,
    GetStorefrontCustomerRentalDetailHttpController,
    GetStorefrontCustomerRentalsHttpController,
    GetStorefrontRentalOfferAvailabilityHttpController,
  ],
  providers: [
    ListAssetUnavailabilityHandler,
    ScheduleAssetUnavailabilityHandler,
    RescheduleAssetUnavailabilityHandler,
    CancelAssetUnavailabilityHandler,
    ChangeAssetUnavailability,
    RentalOperationalFactsValidatorService,
    RentalNumberAllocator,
    { provide: RentalRepository, useClass: PrismaRentalRepository },
    RentalAssetAllocationService,
    RentalAccessoryMutations,
    RentalOfferAvailabilityService,
    ProspectiveRentalCostService,
    RentalProposalResolver,
    DraftRentalDeliveryResolver,
    AddRentalSelectionHandler,
    AssignRentalAccessoriesHandler,
    AssignCustomerToDraftRentalHandler,
    CancelRentalHandler,
    CalculateProspectiveCartCostHandler,
    PreviewDraftRentalCostHandler,
    ChangeRentalDetailsHandler,
    ChangeConfirmedRentalDeliveryAgreementHandler,
    ChangeConfirmedRentalDeliveryHandler,
    ConfirmedRentalDeliveryPreparationService,
    ChangeRentalSelectionQuantityHandler,
    ConfirmRentalHandler,
    RentalConfirmationDeliveryService,
    ConfirmedRentalReschedulingPreparationService,
    PreviewConfirmedRentalPeriodHandler,
    GetRentalConfirmationSummaryHandler,
    CreateConfirmedRentalService,
    CreateDraftRentalService,
    UpdateDraftRentalHandler,
    GetReplacementAssetCandidatesHandler,
    ReplaceConfirmedRentalAssetHandler,
    ReplaceRentalDemandLineAccessoriesHandler,
    RescheduleConfirmedRentalPeriodHandler,
    RestoreConfirmedPackageDemandLineHandler,
    RemoveConfirmedPackageDemandLineHandler,
    RemoveRentalSelectionHandler,
    GetRentalDetailHandler,
    GetRentalFinancialReportHandler,
    GetRentalOperationsHandler,
    GetRentalAccessoryDefaultsHandler,
    GetAssetAvailabilityTimelineHandler,
    GetRentalsCalendarHandler,
    GetRentalsHandler,
    GetRentalOfferAvailabilityHandler,
    GetStorefrontBranchesHandler,
    GetStorefrontCustomerRentalDetailHandler,
    GetStorefrontCustomerRentalsHandler,
    GetStorefrontRentalOfferAvailabilityHandler,
    RentalOwnerSplitCalculator,
    { provide: AcceptedRentalPricingFacts, useClass: AcceptedRentalPricingFactsService },
    { provide: DraftRentalFinancialFacts, useClass: DraftRentalFinancialFactsService },
    { provide: CommittedRentalSelectionsAndDemand, useClass: CommittedRentalSelectionsAndDemandService },
    { provide: RentalLifecycleFacts, useClass: RentalLifecycleFactsService },
    { provide: RentalPhysicalAssignments, useClass: RentalPhysicalAssignmentsService },
  ],
  exports: [
    AcceptedRentalPricingFacts,
    DraftRentalFinancialFacts,
    CommittedRentalSelectionsAndDemand,
    RentalLifecycleFacts,
    RentalPhysicalAssignments,
  ],
})
export class RentalCommitmentModule {}
