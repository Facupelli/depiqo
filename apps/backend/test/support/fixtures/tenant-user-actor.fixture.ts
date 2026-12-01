import { AUTH_ACTOR_TYPES, type AuthUser } from 'src/modules/tenant-management/auth/shared/auth.types';

export function createTenantUserActorFixture({ id, tenantId }: Pick<AuthUser, 'id' | 'tenantId'>): AuthUser {
  return {
    actorType: AUTH_ACTOR_TYPES.TENANT_USER,
    id,
    tenantId,
    email: 'user@example.test',
    name: null,
    avatarUrl: null,
    status: 'ACTIVE',
    mustChangePassword: false,
    emailVerifiedAt: null,
    sessionVersion: 0,
  };
}
