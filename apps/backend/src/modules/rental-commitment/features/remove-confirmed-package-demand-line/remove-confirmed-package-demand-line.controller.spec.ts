import { assert, describe, expect, it } from 'vitest';
import { err, ok } from 'neverthrow';

import { ProblemException } from 'src/core/problem-details';
import { createTenantUserActorFixture } from '../../../../../test/support/fixtures/tenant-user-actor.fixture';
import { stubCommandBus } from '../../../../../test/support/stub-command-bus';

import { RemoveConfirmedPackageDemandLineCommand } from './remove-confirmed-package-demand-line.command';
import { RemoveConfirmedPackageDemandLineHttpController } from './remove-confirmed-package-demand-line.controller';
import { removeConfirmedPackageDemandLineError } from './remove-confirmed-package-demand-line.errors';
import {
  RemoveConfirmedPackageDemandLineParamsDto,
  RemoveConfirmedPackageDemandLineRequestDto,
} from './remove-confirmed-package-demand-line.request.dto';

describe('RemoveConfirmedPackageDemandLineHttpController', () => {
  const params: RemoveConfirmedPackageDemandLineParamsDto = {
    rentalId: 'rental-1',
    demandLineId: 'demand-line-1',
  };
  const dto: RemoveConfirmedPackageDemandLineRequestDto = {
    expectedVersion: 7,
    quantity: 1,
    releaseAssetIds: ['asset-1'],
  };
  const user = createTenantUserActorFixture({ id: 'user-1', tenantId: 'tenant-1' });

  it('dispatches tenant context and returns the confirmed-rental mutation response', async () => {
    const updatedAt = new Date('2030-01-01T10:00:00.000Z');
    const { commandBus, execute } = await stubCommandBus(ok({ rentalId: 'rental-1', version: 8, updatedAt }));
    const controller = new RemoveConfirmedPackageDemandLineHttpController(commandBus);

    await expect(controller.remove(params, dto, user)).resolves.toEqual({
      id: 'rental-1',
      version: 8,
      updatedAt: updatedAt.toISOString(),
    });
    expect(execute).toHaveBeenCalledWith(
      new RemoveConfirmedPackageDemandLineCommand({
        tenantId: 'tenant-1',
        tenantUserId: 'user-1',
        rentalId: 'rental-1',
        demandLineId: 'demand-line-1',
        expectedVersion: 7,
        quantity: 1,
        releaseAssetIds: ['asset-1'],
      }),
    );
  });

  it.each([
    'rental_commitment.demand_line_not_part_of_package',
    'rental_commitment.package_must_retain_demand_line',
    'rental_commitment.invalid_package_demand_line_removal_quantity',
    'rental_commitment.release_asset_count_mismatch',
    'rental_commitment.duplicate_release_asset_ids',
    'rental_commitment.release_asset_demand_line_mismatch',
  ] as const)('maps %s to unprocessable entity Problem Details', async (code) => {
    const applicationError = removeConfirmedPackageDemandLineError(code, 'ignored');
    const { commandBus } = await stubCommandBus(err(applicationError));
    const controller = new RemoveConfirmedPackageDemandLineHttpController(commandBus);

    try {
      await controller.remove(params, dto, user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(422);
      expect(error.getProblemDetails()).toMatchObject({ code });
    }
  });

  it('maps an accessory reference to conflict Problem Details', async () => {
    const applicationError = removeConfirmedPackageDemandLineError(
      'rental_commitment.rental_demand_line_referenced_by_accessory',
      'ignored',
    );
    const { commandBus } = await stubCommandBus(err(applicationError));
    const controller = new RemoveConfirmedPackageDemandLineHttpController(commandBus);

    try {
      await controller.remove(params, dto, user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(409);
      expect(error.getProblemDetails()).toMatchObject({
        code: 'rental_commitment.rental_demand_line_referenced_by_accessory',
      });
    }
  });
});
