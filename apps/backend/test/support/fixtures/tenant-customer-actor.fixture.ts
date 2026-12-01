import { AUTH_ACTOR_TYPES, type AuthCustomer } from 'src/modules/tenant-management/auth/shared/auth.types';

export function createTenantCustomerActorFixture({
  id,
  tenantId,
}: Pick<AuthCustomer, 'id' | 'tenantId'>): AuthCustomer {
  return {
    actorType: AUTH_ACTOR_TYPES.TENANT_CUSTOMER,
    id,
    tenantId,
    email: 'customer@example.test',
    firstName: 'Test',
    lastName: 'Customer',
    phone: null,
    avatarUrl: null,
    onboardingStatus: 'APPROVED',
    emailVerifiedAt: null,
    sessionVersion: 0,
  };
}
