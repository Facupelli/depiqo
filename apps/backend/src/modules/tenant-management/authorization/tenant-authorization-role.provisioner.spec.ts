import { describe, expect, it, vi } from 'vitest';
import { TenantPermission } from '@repo/api-contracts';
import { V2TenantSystemRole } from 'src/generated/prisma/enums';

import { TenantAuthorizationRoleProvisioner } from './tenant-authorization-role.provisioner';
import { DEFAULT_MEMBER_TENANT_PERMISSIONS } from './tenant-permission.registry';

describe('TenantAuthorizationRoleProvisioner', () => {
  it('creates Administrator and Miembro with the canonical Member baseline', async () => {
    type Transaction = Parameters<TenantAuthorizationRoleProvisioner['provision']>[0];
    const create = vi
      .fn<Transaction['v2TenantRole']['create']>()
      .mockResolvedValueOnce({ id: 'administrator-role' })
      .mockResolvedValueOnce({ id: 'member-role' });
    const provisioner = new TenantAuthorizationRoleProvisioner();

    await expect(provisioner.provision({ v2TenantRole: { create } }, 'tenant-1')).resolves.toEqual({
      administratorRoleId: 'administrator-role',
      memberRoleId: 'member-role',
    });

    expect(create).toHaveBeenNthCalledWith(1, {
      data: {
        tenantId: 'tenant-1',
        name: 'Administrador',
        systemRole: V2TenantSystemRole.ADMIN,
      },
      select: { id: true },
    });
    expect(DEFAULT_MEMBER_TENANT_PERMISSIONS).not.toContain(TenantPermission.FinancesRead);
    expect(create).toHaveBeenNthCalledWith(2, {
      data: {
        tenantId: 'tenant-1',
        name: 'Miembro',
        permissions: {
          createMany: {
            data: DEFAULT_MEMBER_TENANT_PERMISSIONS.map((permission) => ({ permission })),
          },
        },
      },
      select: { id: true },
    });
  });
});
