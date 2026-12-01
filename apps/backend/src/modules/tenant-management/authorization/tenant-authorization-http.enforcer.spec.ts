import { describe, expect, it } from 'vitest';
import { ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { TenantPermission } from '@repo/api-contracts';
import { err, ok } from 'neverthrow';

import { LogContext, type RequestLogContext } from 'src/core/logger/log-context';
import { createTenantCustomerActorFixture } from '../../../../test/support/fixtures/tenant-customer-actor.fixture';
import { createTenantUserActorFixture } from '../../../../test/support/fixtures/tenant-user-actor.fixture';
import { mockTenantAuthorization } from '../../../../test/support/mock-tenant-authorization';

import { TenantAuthorizationHttpEnforcer } from './tenant-authorization-http.enforcer';

describe('TenantAuthorizationHttpEnforcer', () => {
  const tenantUser = createTenantUserActorFixture({ id: 'user-1', tenantId: 'tenant-1' });

  function inLogContext(action: () => Promise<void>) {
    const context: RequestLogContext = {
      dbQueries: 0,
      dbDurationMs: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };
    let pendingAction: Promise<void> | undefined;
    LogContext.run(context, () => {
      pendingAction = action();
    });

    if (!pendingAction) throw new Error('Test action was not started.');
    return { context, action: pendingAction };
  }

  function fixture() {
    const tenantAuthorization = mockTenantAuthorization();

    return {
      tenantAuthorization,
      enforcer: new TenantAuthorizationHttpEnforcer(tenantAuthorization),
    };
  }

  it.each([
    ['allows', true, undefined],
    ['denies', false, ForbiddenException],
  ] as const)('%s ONE requirements', async (_label, allowed, exception) => {
    const test = fixture();
    test.tenantAuthorization.hasPermission.mockResolvedValue(ok(allowed));

    const execution = inLogContext(() => test.enforcer.requirePermission(tenantUser, TenantPermission.ProductsRead));

    if (exception) {
      await expect(execution.action).rejects.toBeInstanceOf(exception);
      expect(execution.context.deniedAuthorizationRequirement).toEqual({
        type: 'ONE',
        permissions: [TenantPermission.ProductsRead],
      });
    } else {
      await expect(execution.action).resolves.toBeUndefined();
      expect(execution.context.deniedAuthorizationRequirement).toBeUndefined();
    }
  });

  it.each([
    ['allows', true, undefined],
    ['denies', false, ForbiddenException],
  ] as const)('%s ANY requirements', async (_label, allowed, exception) => {
    const test = fixture();
    test.tenantAuthorization.hasAnyPermission.mockResolvedValue(ok(allowed));

    const execution = inLogContext(() =>
      test.enforcer.requireAnyPermissions(tenantUser, [TenantPermission.ProductsRead, TenantPermission.InventoryRead]),
    );

    if (exception) {
      await expect(execution.action).rejects.toBeInstanceOf(exception);
      expect(execution.context.deniedAuthorizationRequirement).toEqual({
        type: 'ANY',
        permissions: [TenantPermission.ProductsRead, TenantPermission.InventoryRead],
      });
    } else {
      await expect(execution.action).resolves.toBeUndefined();
      expect(execution.context.deniedAuthorizationRequirement).toBeUndefined();
    }
  });

  it.each([
    ['allows', true, undefined],
    ['denies', false, ForbiddenException],
  ] as const)('%s ALL requirements', async (_label, allowed, exception) => {
    const test = fixture();
    test.tenantAuthorization.hasAllPermissions.mockResolvedValue(ok(allowed));

    const execution = inLogContext(() =>
      test.enforcer.requireAllPermissions(tenantUser, [
        TenantPermission.ProductsManage,
        TenantPermission.ProductsAvailabilityManage,
      ]),
    );

    if (exception) {
      await expect(execution.action).rejects.toBeInstanceOf(exception);
      expect(execution.context.deniedAuthorizationRequirement).toEqual({
        type: 'ALL',
        permissions: [TenantPermission.ProductsManage, TenantPermission.ProductsAvailabilityManage],
      });
    } else {
      await expect(execution.action).resolves.toBeUndefined();
      expect(execution.context.deniedAuthorizationRequirement).toBeUndefined();
    }
  });

  it('rejects a non-tenant-user actor with 403 without evaluating permissions', async () => {
    const test = fixture();
    const customer = createTenantCustomerActorFixture({ id: 'customer-1', tenantId: 'tenant-1' });

    await expect(test.enforcer.requirePermission(customer, TenantPermission.ProductsRead)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(test.tenantAuthorization.hasPermission).not.toHaveBeenCalled();
  });

  it('maps a missing authorization subject to 401 without exposing details', async () => {
    const test = fixture();
    test.tenantAuthorization.hasPermission.mockResolvedValue(
      err({ code: 'TenantAuthorizationSubjectNotFound', message: 'sensitive internal detail' }),
    );

    await expect(test.enforcer.requirePermission(tenantUser, TenantPermission.ProductsRead)).rejects.toEqual(
      expect.objectContaining({
        status: 401,
        response: expect.not.stringContaining('sensitive internal detail'),
      }),
    );
  });

  it('maps invalid authorization state to a generic controlled 500', async () => {
    const test = fixture();
    test.tenantAuthorization.hasPermission.mockResolvedValue(
      err({ code: 'TenantAuthorizationStateInvalid', message: 'sensitive internal detail' }),
    );

    const action = test.enforcer.requirePermission(tenantUser, TenantPermission.ProductsRead);
    await expect(action).rejects.toBeInstanceOf(InternalServerErrorException);
    await expect(action).rejects.toMatchObject({
      response: expect.not.stringContaining('sensitive internal detail'),
    });
  });

  it('derives the authorization subject only from authenticated actor IDs', async () => {
    const test = fixture();
    test.tenantAuthorization.hasPermission.mockResolvedValue(ok(true));
    const actor = {
      ...createTenantUserActorFixture({ id: 'trusted-user', tenantId: 'trusted-tenant' }),
      get role(): never {
        throw new Error('legacy role was read');
      },
    };

    await test.enforcer.requirePermission(actor, TenantPermission.ProductsRead);

    expect(test.tenantAuthorization.hasPermission).toHaveBeenCalledWith(
      { tenantId: 'trusted-tenant', tenantUserId: 'trusted-user' },
      TenantPermission.ProductsRead,
    );
  });
});
