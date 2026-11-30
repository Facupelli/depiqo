import { Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import { Prisma } from 'src/generated/prisma/client';

import { BranchFact, BranchFacts, BranchFactsError } from './branch-facts.public-api';
import { TenantConfig } from '../domain/value-objects/tenant-config.value-object';
import { resolveEffectiveTimezone } from '../domain/utils/effective-timezone';

@Injectable()
export class BranchFactsService extends BranchFacts {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async getBranchFacts(input: { tenantId: string; branchId: string }): Promise<Result<BranchFact, BranchFactsError>> {
    const result = await this.getBranchFactsBatch({ tenantId: input.tenantId, branchIds: [input.branchId] });
    if (result.isErr()) return err(result.error);

    const branch = result.value[0];
    if (!branch) return err(this.branchNotFound(input.branchId));
    return ok(branch);
  }

  async getBranchFactsBatch(input: {
    tenantId: string;
    branchIds: string[];
  }): Promise<Result<BranchFact[], BranchFactsError>> {
    const branchIds = [...new Set(input.branchIds)];
    if (branchIds.length === 0) return ok([]);

    const result = await this.loadBranchFacts(input.tenantId, branchIds);
    if (result.isErr()) return err(result.error);

    const found = new Set(result.value.map((branch) => branch.branchId));
    const missingBranchId = branchIds.find((branchId) => !found.has(branchId));
    if (missingBranchId) return err(this.branchNotFound(missingBranchId));

    return result;
  }

  async listBranchFacts(input: { tenantId: string }): Promise<Result<BranchFact[], BranchFactsError>> {
    return this.loadBranchFacts(input.tenantId);
  }

  private async loadBranchFacts(
    tenantId: string,
    branchIds?: string[],
  ): Promise<Result<BranchFact[], BranchFactsError>> {
    const branches = await this.prisma.client.v2Branch.findMany({
      where: { tenantId, ...(branchIds ? { id: { in: branchIds } } : {}) },
      select: {
        id: true,
        name: true,
        address: true,
        isActive: true,
        deletedAt: true,
        timezone: true,
        operationalLocationFormattedAddress: true,
        operationalLocationLatitude: true,
        operationalLocationLongitude: true,
        operationalLocationStreet: true,
        operationalLocationStreetNumber: true,
        operationalLocationCity: true,
        operationalLocationStateRegion: true,
        operationalLocationPostalCode: true,
        operationalLocationCountry: true,
        operationalLocationProviderPlaceId: true,
        tenant: { select: { config: true } },
      },
    });

    const config = branches[0] ? this.reconstituteTenantConfig(branches[0].tenant.config) : null;
    if (branches.length > 0 && !config) {
      return err({
        code: 'TenantConfigurationInvalid',
        message: `Tenant "${tenantId}" configuration is invalid.`,
      });
    }

    try {
      return ok(
        branches.map((branch) => {
          const effectiveTimezone = resolveEffectiveTimezone(branch.timezone, config!.timezone);
          const operationalLocation =
            branch.operationalLocationFormattedAddress !== null &&
            branch.operationalLocationLatitude !== null &&
            branch.operationalLocationLongitude !== null
              ? {
                  formattedAddress: branch.operationalLocationFormattedAddress,
                  latitude: branch.operationalLocationLatitude,
                  longitude: branch.operationalLocationLongitude,
                  street: branch.operationalLocationStreet,
                  streetNumber: branch.operationalLocationStreetNumber,
                  city: branch.operationalLocationCity,
                  stateRegion: branch.operationalLocationStateRegion,
                  postalCode: branch.operationalLocationPostalCode,
                  country: branch.operationalLocationCountry,
                  providerPlaceId: branch.operationalLocationProviderPlaceId,
                }
              : null;
          const branchTimezone = branch.timezone;
          const tenantTimezone = config!.timezone;
          let timezoneSource: BranchFact['timezoneSource'];
          if (branch.timezone?.trim()) {
            timezoneSource = 'BRANCH';
          } else if (config!.timezone?.trim()) {
            timezoneSource = 'TENANT';
          } else {
            timezoneSource = 'DEFAULT';
          }

          return {
            branchId: branch.id,
            displayName: branch.name,
            displayAddress: branch.operationalLocationFormattedAddress?.trim() || branch.address?.trim() || null,
            isActive: branch.isActive,
            isDeleted: branch.deletedAt !== null,
            effectiveTimezone,
            operationalLocation,
            branchTimezone,
            tenantTimezone,
            timezoneSource,
          };
        }),
      );
    } catch {
      return err({
        code: 'TenantConfigurationInvalid',
        message: `Tenant "${tenantId}" configuration is invalid.`,
      });
    }
  }

  private branchNotFound(branchId: string): BranchFactsError {
    return { code: 'BranchNotFound', message: `Branch "${branchId}" was not found.` };
  }

  private reconstituteTenantConfig(config: Prisma.JsonValue): TenantConfig | null {
    try {
      return TenantConfig.reconstitute(config);
    } catch {
      return null;
    }
  }
}
