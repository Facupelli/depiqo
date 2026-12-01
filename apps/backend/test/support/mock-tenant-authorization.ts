import { vi } from 'vitest';

import type { TenantAuthorization } from 'src/modules/tenant-management/authorization/tenant-authorization.public-api';

export function mockTenantAuthorization() {
  return {
    getEffectivePermissions: vi.fn<TenantAuthorization['getEffectivePermissions']>(),
    hasPermission: vi.fn<TenantAuthorization['hasPermission']>(),
    hasAnyPermission: vi.fn<TenantAuthorization['hasAnyPermission']>(),
    hasAllPermissions: vi.fn<TenantAuthorization['hasAllPermissions']>(),
  } satisfies TenantAuthorization;
}
