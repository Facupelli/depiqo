import { describe, expect, it } from 'vitest';
import { TenantPermission } from '@repo/api-contracts';
import { Reflector } from '@nestjs/core';

import {
  AuthorizationExempt,
  ConditionalAuthorization,
  RequireAllPermissions,
  RequireAnyPermission,
  RequirePermission,
} from './tenant-authorization.decorators';
import {
  TENANT_AUTHORIZATION_REQUIREMENT_KEY,
  type TenantAuthorizationRequirement,
} from './tenant-authorization-requirement';

describe('tenant authorization decorators', () => {
  const reflector = new Reflector();

  it('stores a one-permission requirement', () => {
    @RequirePermission(TenantPermission.RentalsConfirm)
    class TestController {}

    expectRequirementOn(TestController, {
      type: 'ONE',
      permission: TenantPermission.RentalsConfirm,
    });
  });

  it('stores every any-of permission', () => {
    @RequireAnyPermission(TenantPermission.RentalsProposalsManage, TenantPermission.ProductsRead)
    class TestController {}

    expectRequirementOn(TestController, {
      type: 'ANY',
      permissions: [TenantPermission.RentalsProposalsManage, TenantPermission.ProductsRead],
    });
  });

  it('stores every all-of permission', () => {
    @RequireAllPermissions(TenantPermission.ProductsManage, TenantPermission.ProductsAvailabilityManage)
    class TestController {}

    expectRequirementOn(TestController, {
      type: 'ALL',
      permissions: [TenantPermission.ProductsManage, TenantPermission.ProductsAvailabilityManage],
    });
  });

  it('resolves method metadata ahead of class metadata', () => {
    @RequirePermission(TenantPermission.ProductsRead)
    class TestController {
      @RequireAllPermissions(TenantPermission.ProductsManage, TenantPermission.ProductsAvailabilityManage)
      handler() {}
    }

    const requirement = reflector.getAllAndOverride<TenantAuthorizationRequirement>(
      TENANT_AUTHORIZATION_REQUIREMENT_KEY,
      [TestController.prototype.handler, TestController],
    );

    expect(requirement).toEqual({
      type: 'ALL',
      permissions: [TenantPermission.ProductsManage, TenantPermission.ProductsAvailabilityManage],
    });
  });

  it('stores an explicit exemption', () => {
    @AuthorizationExempt()
    class TestController {}

    expectRequirementOn(TestController, { type: 'EXEMPT' });
  });

  it('stores conditional authorization distinctly from an exemption', () => {
    @ConditionalAuthorization()
    class ConditionalController {}

    @AuthorizationExempt()
    class ExemptController {}

    expectRequirementOn(ConditionalController, { type: 'CONDITIONAL' });
    expectRequirementOn(ExemptController, { type: 'EXEMPT' });
  });

  it('rejects an empty any-of declaration at runtime', () => {
    expect(() => Reflect.apply(RequireAnyPermission, undefined, [])).toThrow(
      'RequireAnyPermission requires at least one tenant permission.',
    );
  });

  it('rejects an empty all-of declaration at runtime', () => {
    expect(() => Reflect.apply(RequireAllPermissions, undefined, [])).toThrow(
      'RequireAllPermissions requires at least one tenant permission.',
    );
  });

  it('rejects conflicting declarations on the same target', () => {
    expect(() => {
      @AuthorizationExempt()
      @RequirePermission(TenantPermission.ProductsRead)
      class TestController {}

      return TestController;
    }).toThrow('Only one tenant authorization declaration may be applied to the same target.');
  });

  function expectRequirementOn(target: Parameters<ClassDecorator>[0], expected: TenantAuthorizationRequirement): void {
    const metadata: unknown = Reflect.getOwnMetadata(TENANT_AUTHORIZATION_REQUIREMENT_KEY, target);
    expect(metadata).toEqual(expected);
  }
});
