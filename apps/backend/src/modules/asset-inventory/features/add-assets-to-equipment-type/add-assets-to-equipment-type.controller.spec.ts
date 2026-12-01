import { assert, describe, expect, it, vi } from 'vitest';
import { err } from 'neverthrow';

import { ProblemException } from 'src/core/problem-details';
import { TenantAuthorizationHttpEnforcer } from 'src/modules/tenant-management/authorization/tenant-authorization-http.enforcer';
import { createTenantUserActorFixture } from '../../../../../test/support/fixtures/tenant-user-actor.fixture';
import { mockTenantAuthorization } from '../../../../../test/support/mock-tenant-authorization';
import { stubCommandBus } from '../../../../../test/support/stub-command-bus';

import { AddAssetsToEquipmentTypeHttpController } from './add-assets-to-equipment-type.controller';
import { addAssetsToEquipmentTypeError } from './add-assets-to-equipment-type.errors';
import {
  AddAssetsToEquipmentTypeParamsDto,
  AddAssetsToEquipmentTypeRequestDto,
} from './add-assets-to-equipment-type.request.dto';

describe('AddAssetsToEquipmentTypeHttpController', () => {
  it('maps expected failures to Problem Details with the feature error and cause', async () => {
    const cause = new Error('equipment type not found');
    const applicationError = addAssetsToEquipmentTypeError(
      'asset_inventory.equipment_type_not_found',
      cause.message,
      cause,
      { equipmentTypeId: 'equipment-type-1' },
    );
    const { commandBus } = await stubCommandBus(err(applicationError));
    const enforcer = new TenantAuthorizationHttpEnforcer(mockTenantAuthorization());
    const requirePermission = vi.spyOn(enforcer, 'requirePermission');
    const controller = new AddAssetsToEquipmentTypeHttpController(commandBus, enforcer);
    const params: AddAssetsToEquipmentTypeParamsDto = { equipmentTypeId: 'equipment-type-1' };
    const dto: AddAssetsToEquipmentTypeRequestDto = {
      assets: [{ branchId: 'branch-1', serialNumber: 'SERIAL-1' }],
    };
    const user = createTenantUserActorFixture({ id: 'user-1', tenantId: 'tenant-1' });

    try {
      await controller.create(params, dto, user);
      throw new Error('Expected controller to throw');
    } catch (error) {
      assert(error instanceof ProblemException);
      expect(error.getStatus()).toBe(404);
      expect(error.getProblemDetails()).toMatchObject({
        type: expect.stringContaining('asset_inventory.equipment_type_not_found'),
        title: 'Equipment type not found',
        status: 404,
        code: 'asset_inventory.equipment_type_not_found',
        equipmentTypeId: 'equipment-type-1',
      });
      expect(error.getApplicationError()).toEqual(applicationError);
      expect(error.getCause()).toBe(cause);
    }
    expect(requirePermission).not.toHaveBeenCalled();
  });
});
