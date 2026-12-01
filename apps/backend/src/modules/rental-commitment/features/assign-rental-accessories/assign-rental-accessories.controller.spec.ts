import { assert, describe, expect, it } from 'vitest';
import { err, ok } from 'neverthrow';

import { ProblemException } from 'src/core/problem-details';
import { createTenantUserActorFixture } from '../../../../../test/support/fixtures/tenant-user-actor.fixture';
import { stubCommandBus } from '../../../../../test/support/stub-command-bus';

import { AssignRentalAccessoriesHttpController } from './assign-rental-accessories.controller';
import { assignRentalAccessoriesError } from './assign-rental-accessories.errors';
import {
  AssignRentalAccessoriesParamsDto,
  AssignRentalAccessoriesRequestDto,
} from './assign-rental-accessories.request.dto';

function requestInput() {
  const params: AssignRentalAccessoriesParamsDto = { rentalId: 'rental-1' };
  const dto: AssignRentalAccessoriesRequestDto = {
    expectedVersion: 4,
    accessories: [
      {
        sourceRentalDemandLineId: 'demand-line-1',
        equipmentTypeId: 'equipment-type-1',
        quantity: 4,
      },
    ],
  };
  const user = createTenantUserActorFixture({ id: 'user-1', tenantId: 'tenant-1' });
  return { params, dto, user };
}

describe('AssignRentalAccessoriesHttpController', () => {
  it('forwards the expected rental version to the command', async () => {
    const { commandBus, execute } = await stubCommandBus(ok(undefined));
    const input = requestInput();
    await new AssignRentalAccessoriesHttpController(commandBus).assignAccessories(input.params, input.dto, input.user);

    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({ expectedVersion: 4, rentalId: 'rental-1', tenantId: 'tenant-1' }),
    );
  });

  it('maps a deterministic availability failure with its safe extension', async () => {
    const applicationError = assignRentalAccessoriesError(
      'rental_commitment.insufficient_asset_availability',
      'ignored',
      undefined,
      {
        availability: {
          sourceRentalDemandLineId: 'demand-line-1',
          equipmentTypeId: 'equipment-type-1',
          requestedQuantity: 4,
          availableQuantity: 3,
        },
      },
    );
    const { commandBus } = await stubCommandBus(err(applicationError));
    const controller = new AssignRentalAccessoriesHttpController(commandBus);
    const input = requestInput();

    try {
      await controller.assignAccessories(input.params, input.dto, input.user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(409);
      expect(error.getProblemDetails()).toMatchObject({
        code: 'rental_commitment.insufficient_asset_availability',
        availability: applicationError.context?.availability,
      });
    }
  });

  it('does not attach a row extension for an availability race', async () => {
    const applicationError = assignRentalAccessoriesError('rental_commitment.asset_availability_changed', 'ignored');
    const { commandBus } = await stubCommandBus(err(applicationError));
    const controller = new AssignRentalAccessoriesHttpController(commandBus);
    const input = requestInput();

    try {
      await controller.assignAccessories(input.params, input.dto, input.user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(409);
      expect(error.getProblemDetails()).toMatchObject({
        code: 'rental_commitment.asset_availability_changed',
      });
      expect(error.getProblemDetails()).not.toHaveProperty('availability');
    }
  });
});
