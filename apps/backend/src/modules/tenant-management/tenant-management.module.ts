import { Module } from '@nestjs/common';

import { GeocodingModule } from '../shared/geocoding/geocoding.module';
import { BranchAddressResolver } from './application/services/branch-address-resolver.service';
import { TenantCategoryTaxonomyService } from './public-api/tenant-category-taxonomy.service';
import { RentalCustomerContactFactsService } from './public-api/rental-customer-contact-facts.service';
import { RentalCustomerIdentityFacts } from './public-api/rental-customer-identity-facts.public-api';
import { RentalCustomerIdentityFactsService } from './public-api/rental-customer-identity-facts.service';
import { TenantIdentityFactsService } from './public-api/tenant-identity-facts.service';
import { TenantBrandingFactsService } from './public-api/tenant-branding-facts.service';
import { TenantContractSignerFactsService } from './public-api/tenant-contract-signer-facts.service';
import { RentalCustomerProfileFactsService } from './public-api/rental-customer-profile-facts.service';
import { RetainedRentalCustomerProfileFactsService } from './public-api/retained-rental-customer-profile-facts.service';
import { TenantNotificationPreferencesService } from './public-api/tenant-notification-preferences.service';
import { TenantBillingPreferencesService } from './public-api/tenant-billing-preferences.service';
import { TenantInsuranceOfferingTermsService } from './public-api/tenant-insurance-offering-terms.service';
import { TenantPresentationPreferencesService } from './public-api/tenant-presentation-preferences.service';
import { BranchRentalAssetBufferSettingsService } from './public-api/branch-rental-asset-buffer-settings.service';
import { BranchFactsService } from './public-api/branch-facts.service';
import { BranchFacts } from './public-api/branch-facts.public-api';
import { BranchScheduleEligibilityService } from './public-api/branch-schedule-eligibility.service';
import { BranchScheduleEligibility } from './public-api/branch-schedule-eligibility.public-api';
import { RentalCustomerOperationalEligibilityService } from './public-api/rental-customer-operational-eligibility.service';
import { RentalCustomerOperationalEligibility } from './public-api/rental-customer-operational-eligibility.public-api';
import { TenantOperationalFactsService } from './public-api/tenant-operational-facts.service';
import { TenantOperationalFacts } from './public-api/tenant-operational-facts.public-api';
import { TenantIdentityFacts } from './public-api/tenant-identity-facts.public-api';
import { TenantBrandingFacts } from './public-api/tenant-branding-facts.public-api';
import { TenantContractSignerFacts } from './public-api/tenant-contract-signer-facts.public-api';
import { RentalCustomerProfileFacts } from './public-api/rental-customer-profile-facts.public-api';
import { RetainedRentalCustomerProfileFacts } from './public-api/retained-rental-customer-profile-facts.public-api';
import { AuthModule } from './auth/auth.module';
import { TenantAuthorizationModule } from './authorization/tenant-authorization.module';
import { TenantAuthorizationRoleProvisioner } from './authorization/tenant-authorization-role.provisioner';
import { ApproveSubmittedCustomerOnboardingHttpController } from './features/approve-submitted-customer-onboarding/approve-submitted-customer-onboarding.controller';
import { ApproveSubmittedCustomerOnboardingHandler } from './features/approve-submitted-customer-onboarding/approve-submitted-customer-onboarding.handler';
import { CreateContractSignerHttpController } from './features/create-contract-signer/create-contract-signer.controller';
import { CreateContractSignerHandler } from './features/create-contract-signer/create-contract-signer.handler';
import { CreateBranchHttpController } from './features/create-branch/create-branch.controller';
import { CreateBranchHandler } from './features/create-branch/create-branch.handler';
import {
  GetBranchRentalAssetBufferHttpController,
  UpdateBranchRentalAssetBufferHttpController,
} from './features/branch-rental-asset-buffer/branch-rental-asset-buffer.controller';
import { GetBranchRentalAssetBufferHandler } from './features/branch-rental-asset-buffer/get-branch-rental-asset-buffer.handler';
import { UpdateBranchRentalAssetBufferHandler } from './features/branch-rental-asset-buffer/update-branch-rental-asset-buffer.handler';
import { GetBranchDetailHttpController } from './features/get-branch-detail/get-branch-detail.controller';
import { GetBranchDetailHandler } from './features/get-branch-detail/get-branch-detail.handler';
import { GetBackofficeCustomerProfileHttpController } from './features/get-backoffice-customer-profile/get-backoffice-customer-profile.controller';
import { GetBackofficeCustomerProfileHandler } from './features/get-backoffice-customer-profile/get-backoffice-customer-profile.handler';
import { GetBackofficeCustomerSensitiveProfileHttpController } from './features/get-backoffice-customer-sensitive-profile/get-backoffice-customer-sensitive-profile.controller';
import { GetBackofficeCustomerSensitiveProfileHandler } from './features/get-backoffice-customer-sensitive-profile/get-backoffice-customer-sensitive-profile.handler';
import { GetCustomerProfileDetailHttpController } from './features/get-customer-profile-detail/get-customer-profile-detail.controller';
import { GetCustomerIdentityDocumentDescriptorHttpController } from './features/get-customer-identity-document-descriptor/get-customer-identity-document-descriptor.controller';
import { GetCustomerIdentityDocumentDescriptorHandler } from './features/get-customer-identity-document-descriptor/get-customer-identity-document-descriptor.handler';
import { GetCustomerProfileDetailHandler } from './features/get-customer-profile-detail/get-customer-profile-detail.handler';
import { GetBranchesHttpController } from './features/get-branches/get-branches.controller';
import { GetBranchesHandler } from './features/get-branches/get-branches.handler';
import { SearchBranchAddressSuggestionsHttpController } from './features/search-branch-address-suggestions/search-branch-address-suggestions.controller';
import { SearchBranchAddressSuggestionsHandler } from './features/search-branch-address-suggestions/search-branch-address-suggestions.handler';
import { GetStorefrontBranchScheduleSlotsHttpController } from './features/get-storefront-branch-schedule-slots/get-storefront-branch-schedule-slots.controller';
import { GetStorefrontBranchScheduleSlotsHandler } from './features/get-storefront-branch-schedule-slots/get-storefront-branch-schedule-slots.handler';
import { GetStorefrontBranchSchedulesHttpController } from './features/get-storefront-branch-schedules/get-storefront-branch-schedules.controller';
import { GetStorefrontBranchSchedulesHandler } from './features/get-storefront-branch-schedules/get-storefront-branch-schedules.handler';
import { GetContractSignerHttpController } from './features/get-contract-signer/get-contract-signer.controller';
import { GetContractSignerHandler } from './features/get-contract-signer/get-contract-signer.handler';
import { GetCurrentTenantHttpController } from './features/get-current-tenant/get-current-tenant.controller';
import { GetCurrentTenantHandler } from './features/get-current-tenant/get-current-tenant.handler';
import { GetCustomDomainHttpController } from './features/get-custom-domain/get-custom-domain.controller';
import { GetCustomDomainHandler } from './features/get-custom-domain/get-custom-domain.handler';
import { GetPublicTenantConfigHttpController } from './features/get-public-tenant-config/get-public-tenant-config.controller';
import { GetPublicTenantConfigHandler } from './features/get-public-tenant-config/get-public-tenant-config.handler';
import { GetCustomerSummaryHttpController } from './features/get-customer-summary/get-customer-summary.controller';
import { GetCustomerSummaryHandler } from './features/get-customer-summary/get-customer-summary.handler';
import { GetPendingCustomerOnboardingCountHttpController } from './features/get-pending-customer-onboarding-count/get-pending-customer-onboarding-count.controller';
import { GetPendingCustomerOnboardingCountHandler } from './features/get-pending-customer-onboarding-count/get-pending-customer-onboarding-count.handler';
import { GetRentalCustomersHttpController } from './features/get-rental-customers/get-rental-customers.controller';
import { GetRentalCustomersHandler } from './features/get-rental-customers/get-rental-customers.handler';
import { GetCurrentRentalCustomerProfileHttpController } from './customer/features/get-current-rental-customer-profile/get-current-rental-customer-profile.controller';
import { GetCurrentRentalCustomerProfileHandler } from './customer/features/get-current-rental-customer-profile/get-current-rental-customer-profile.handler';
import { SubmitCustomerProfileHttpController } from './customer/features/submit-customer-profile/submit-customer-profile.controller';
import { SubmitCustomerProfileHandler } from './customer/features/submit-customer-profile/submit-customer-profile.handler';
import { RegisterTenantWithOwnerController } from './features/register-tenant-with-owner/register-tenant-with-owner.controller';
import { RegisterTenantWithOwnerService } from './features/register-tenant-with-owner/register-tenant-with-owner.service';
import { RegisterCustomDomainHttpController } from './features/register-custom-domain/register-custom-domain.controller';
import { RegisterCustomDomainHandler } from './features/register-custom-domain/register-custom-domain.handler';
import { RefreshCustomDomainStatusHttpController } from './features/refresh-custom-domain-status/refresh-custom-domain-status.controller';
import { RefreshCustomDomainStatusHandler } from './features/refresh-custom-domain-status/refresh-custom-domain-status.handler';
import { RejectSubmittedCustomerOnboardingHttpController } from './features/reject-submitted-customer-onboarding/reject-submitted-customer-onboarding.controller';
import { RejectSubmittedCustomerOnboardingHandler } from './features/reject-submitted-customer-onboarding/reject-submitted-customer-onboarding.handler';
import { UpdateBranchHttpController } from './features/update-branch/update-branch.controller';
import { UpdateContractSignerHttpController } from './features/update-contract-signer/update-contract-signer.controller';
import { UpdateContractSignerHandler } from './features/update-contract-signer/update-contract-signer.handler';
import { UpdateBranchHandler } from './features/update-branch/update-branch.handler';
import { UpdateTenantBrandingHttpController } from './features/update-tenant-branding/update-tenant-branding.controller';
import { UpdateTenantBrandingHandler } from './features/update-tenant-branding/update-tenant-branding.handler';
import { UpdateTenantConfigHttpController } from './features/update-tenant-config/update-tenant-config.controller';
import { UpdateTenantConfigHandler } from './features/update-tenant-config/update-tenant-config.handler';
import { BranchRepository } from './infrastructure/persistence/repositories/branch.repository';
import { TenantRepository } from './infrastructure/persistence/repositories/tenant.repository';
import { TenantCategoryTaxonomy } from './public-api/tenant-category-taxonomy.public-api';
import { RentalCustomerContactFacts } from './public-api/rental-customer-contact-facts.public-api';
import { TenantNotificationPreferences } from './public-api/tenant-notification-preferences.public-api';
import { TenantBillingPreferences } from './public-api/tenant-billing-preferences.public-api';
import { TenantInsuranceOfferingTerms } from './public-api/tenant-insurance-offering-terms.public-api';
import { TenantPresentationPreferences } from './public-api/tenant-presentation-preferences.public-api';
import { BranchRentalAssetBufferSettings } from './public-api/branch-rental-asset-buffer-settings.public-api';
import { TenantContextModule } from './tenant-context/tenant-context.module';
import { CustomHostnameProvider } from './application/ports/custom-hostname-provider.port';
import { CloudflareCustomHostnameService } from './infrastructure/cloudflare-custom-hostname.service';
import { CreateCategoryHttpController } from './features/create-category/create-category.controller';
import { CreateCategoryHandler } from './features/create-category/create-category.handler';
import { GetCategoriesHttpController } from './features/get-categories/get-categories.controller';
import { GetCategoriesHandler } from './features/get-categories/get-categories.handler';
import { GetStorefrontCategoriesHttpController } from './features/get-storefront-categories/get-storefront-categories.controller';
import { GetStorefrontCategoriesHandler } from './features/get-storefront-categories/get-storefront-categories.handler';
import { ManageTenantRolesHttpController } from './features/manage-roles/manage-roles.controller';
import { ManageTenantTeamHttpController } from './features/manage-team/manage-team.controller';
import {
  CreateTenantRoleHandler,
  DeleteTenantRoleHandler,
  GetTenantPermissionCatalogHandler,
  GetTenantRoleHandler,
  GetTenantRolesHandler,
  UpdateTenantRoleHandler,
} from './features/manage-roles/manage-roles.handlers';
import {
  ChangeTenantCollaboratorRoleHandler,
  CreateTenantCollaboratorHandler,
  GetTenantCollaboratorHandler,
  GetTenantCollaboratorsHandler,
  ReactivateTenantCollaboratorHandler,
  ResetTenantCollaboratorPasswordHandler,
  SuspendTenantCollaboratorHandler,
} from './features/manage-team/manage-team.handlers';

@Module({
  imports: [AuthModule, GeocodingModule, TenantAuthorizationModule, TenantContextModule],
  controllers: [
    CreateCategoryHttpController,
    GetCategoriesHttpController,
    GetStorefrontCategoriesHttpController,
    ManageTenantRolesHttpController,
    ManageTenantTeamHttpController,
    ApproveSubmittedCustomerOnboardingHttpController,
    CreateBranchHttpController,
    CreateContractSignerHttpController,
    SearchBranchAddressSuggestionsHttpController,
    GetBranchDetailHttpController,
    GetBranchRentalAssetBufferHttpController,
    UpdateBranchRentalAssetBufferHttpController,
    GetBranchesHttpController,
    GetCurrentRentalCustomerProfileHttpController,
    GetBackofficeCustomerProfileHttpController,
    GetBackofficeCustomerSensitiveProfileHttpController,
    GetCustomerProfileDetailHttpController,
    GetCustomerIdentityDocumentDescriptorHttpController,
    GetContractSignerHttpController,
    GetCurrentTenantHttpController,
    GetCustomDomainHttpController,
    GetPublicTenantConfigHttpController,
    GetCustomerSummaryHttpController,
    GetRentalCustomersHttpController,
    GetPendingCustomerOnboardingCountHttpController,
    GetStorefrontBranchScheduleSlotsHttpController,
    GetStorefrontBranchSchedulesHttpController,
    RegisterCustomDomainHttpController,
    RegisterTenantWithOwnerController,
    RefreshCustomDomainStatusHttpController,
    RejectSubmittedCustomerOnboardingHttpController,
    SubmitCustomerProfileHttpController,
    UpdateBranchHttpController,
    UpdateContractSignerHttpController,
    UpdateTenantBrandingHttpController,
    UpdateTenantConfigHttpController,
  ],
  providers: [
    CreateCategoryHandler,
    GetCategoriesHandler,
    GetStorefrontCategoriesHandler,
    GetTenantRolesHandler,
    GetTenantRoleHandler,
    GetTenantPermissionCatalogHandler,
    CreateTenantRoleHandler,
    UpdateTenantRoleHandler,
    DeleteTenantRoleHandler,
    GetTenantCollaboratorsHandler,
    GetTenantCollaboratorHandler,
    CreateTenantCollaboratorHandler,
    ChangeTenantCollaboratorRoleHandler,
    SuspendTenantCollaboratorHandler,
    ReactivateTenantCollaboratorHandler,
    ResetTenantCollaboratorPasswordHandler,
    BranchRepository,
    BranchAddressResolver,
    TenantRepository,
    CloudflareCustomHostnameService,
    { provide: CustomHostnameProvider, useExisting: CloudflareCustomHostnameService },
    ApproveSubmittedCustomerOnboardingHandler,
    CreateBranchHandler,
    CreateContractSignerHandler,
    GetBranchDetailHandler,
    GetBranchRentalAssetBufferHandler,
    UpdateBranchRentalAssetBufferHandler,
    GetBranchesHandler,
    SearchBranchAddressSuggestionsHandler,
    GetCurrentRentalCustomerProfileHandler,
    GetBackofficeCustomerProfileHandler,
    GetBackofficeCustomerSensitiveProfileHandler,
    GetCustomerProfileDetailHandler,
    GetCustomerIdentityDocumentDescriptorHandler,
    GetContractSignerHandler,
    GetCurrentTenantHandler,
    GetCustomDomainHandler,
    GetPublicTenantConfigHandler,
    GetCustomerSummaryHandler,
    GetRentalCustomersHandler,
    GetPendingCustomerOnboardingCountHandler,
    GetStorefrontBranchScheduleSlotsHandler,
    GetStorefrontBranchSchedulesHandler,
    RegisterCustomDomainHandler,
    RegisterTenantWithOwnerService,
    TenantAuthorizationRoleProvisioner,
    RefreshCustomDomainStatusHandler,
    RejectSubmittedCustomerOnboardingHandler,
    SubmitCustomerProfileHandler,
    UpdateBranchHandler,
    UpdateContractSignerHandler,
    UpdateTenantBrandingHandler,
    UpdateTenantConfigHandler,
    { provide: RentalCustomerContactFacts, useClass: RentalCustomerContactFactsService },
    { provide: RentalCustomerIdentityFacts, useClass: RentalCustomerIdentityFactsService },
    { provide: TenantIdentityFacts, useClass: TenantIdentityFactsService },
    { provide: TenantBrandingFacts, useClass: TenantBrandingFactsService },
    { provide: TenantContractSignerFacts, useClass: TenantContractSignerFactsService },
    { provide: RentalCustomerProfileFacts, useClass: RentalCustomerProfileFactsService },
    { provide: RetainedRentalCustomerProfileFacts, useClass: RetainedRentalCustomerProfileFactsService },
    { provide: TenantCategoryTaxonomy, useClass: TenantCategoryTaxonomyService },
    { provide: TenantNotificationPreferences, useClass: TenantNotificationPreferencesService },
    { provide: TenantBillingPreferences, useClass: TenantBillingPreferencesService },
    { provide: TenantInsuranceOfferingTerms, useClass: TenantInsuranceOfferingTermsService },
    { provide: TenantPresentationPreferences, useClass: TenantPresentationPreferencesService },
    { provide: BranchRentalAssetBufferSettings, useClass: BranchRentalAssetBufferSettingsService },
    { provide: TenantOperationalFacts, useClass: TenantOperationalFactsService },
    { provide: BranchFacts, useClass: BranchFactsService },
    { provide: BranchScheduleEligibility, useClass: BranchScheduleEligibilityService },
    { provide: RentalCustomerOperationalEligibility, useClass: RentalCustomerOperationalEligibilityService },
  ],
  exports: [
    TenantAuthorizationModule,
    RentalCustomerContactFacts,
    RentalCustomerIdentityFacts,
    TenantIdentityFacts,
    TenantBrandingFacts,
    TenantContractSignerFacts,
    RentalCustomerProfileFacts,
    RetainedRentalCustomerProfileFacts,
    TenantCategoryTaxonomy,
    TenantNotificationPreferences,
    TenantBillingPreferences,
    TenantInsuranceOfferingTerms,
    TenantPresentationPreferences,
    BranchRentalAssetBufferSettings,
    TenantOperationalFacts,
    BranchFacts,
    BranchScheduleEligibility,
    RentalCustomerOperationalEligibility,
  ],
})
export class TenantManagementModule {}
