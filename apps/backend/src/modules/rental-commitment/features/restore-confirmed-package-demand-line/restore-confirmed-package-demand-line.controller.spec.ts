import { assert, describe, expect, it } from 'vitest';
import { err, ok } from 'neverthrow';

import { ProblemException } from 'src/core/problem-details';
import { createTenantUserActorFixture } from '../../../../../test/support/fixtures/tenant-user-actor.fixture';
import { stubCommandBus } from '../../../../../test/support/stub-command-bus';

import { RestoreConfirmedPackageDemandLineCommand } from './restore-confirmed-package-demand-line.command';
import { RestoreConfirmedPackageDemandLineHttpController } from './restore-confirmed-package-demand-line.controller';
import { restoreConfirmedPackageDemandLineError } from './restore-confirmed-package-demand-line.errors';
import {
  RestoreConfirmedPackageDemandLineParamsDto,
  RestoreConfirmedPackageDemandLineRequestDto,
} from './restore-confirmed-package-demand-line.request.dto';

describe('RestoreConfirmedPackageDemandLineHttpController', () => {
  const params: RestoreConfirmedPackageDemandLineParamsDto = {
    rentalId: 'rental-1',
    demandLineId: 'demand-line-1',
  };
  const dto: RestoreConfirmedPackageDemandLineRequestDto = { expectedVersion: 7, quantity: 1 };
  const user = createTenantUserActorFixture({ id: 'user-1', tenantId: 'tenant-1' });

  it('dispatches tenant context and returns the confirmed-rental mutation response', async () => {
    const updatedAt = new Date('2030-01-01T10:00:00.000Z');
    const { commandBus, execute } = await stubCommandBus(ok({ rentalId: 'rental-1', version: 8, updatedAt }));
    const controller = new RestoreConfirmedPackageDemandLineHttpController(commandBus);

    await expect(controller.restore(params, dto, user)).resolves.toEqual({
      id: 'rental-1',
      version: 8,
      updatedAt: updatedAt.toISOString(),
    });
    expect(execute).toHaveBeenCalledWith(
      new RestoreConfirmedPackageDemandLineCommand({
        tenantId: 'tenant-1',
        tenantUserId: 'user-1',
        rentalId: 'rental-1',
        demandLineId: 'demand-line-1',
        expectedVersion: 7,
        quantity: 1,
      }),
    );
  });

  it('maps an already-current demand line to conflict Problem Details', async () => {
    const applicationError = restoreConfirmedPackageDemandLineError(
      'rental_commitment.rental_demand_line_already_current',
      'ignored',
    );
    const { commandBus } = await stubCommandBus(err(applicationError));
    const controller = new RestoreConfirmedPackageDemandLineHttpController(commandBus);

    try {
      await controller.restore(params, dto, user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(409);
      expect(error.getProblemDetails()).toMatchObject({
        code: 'rental_commitment.rental_demand_line_already_current',
      });
    }
  });
});
