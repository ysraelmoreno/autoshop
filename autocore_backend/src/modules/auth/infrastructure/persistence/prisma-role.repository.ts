import { Injectable } from '@nestjs/common';
import { Permission } from '../../domain/value-objects/permission.vo';
import type { RoleName } from '../../domain/value-objects/role-name.vo';
import { RoleAggregate } from '../../domain/aggregates/role.aggregate';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { isRoleName } from '../../domain/value-objects/role-name.vo';
import { randomUUID } from 'node:crypto';

const DEFAULT_ADMIN_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('service-order', 'approve'),
  Permission.create('service-order', 'manage'),
  Permission.create('service-order', 'cancel'),
  Permission.create('clients', 'read'),
  Permission.create('clients', 'create'),
  Permission.create('clients', 'update'),
  Permission.create('clients', 'delete'),
  Permission.create('inventory', 'read'),
  Permission.create('inventory', 'create'),
  Permission.create('inventory', 'update'),
  Permission.create('inventory', 'delete'),
  Permission.create('vehicles', 'read'),
  Permission.create('vehicles', 'create'),
  Permission.create('vehicles', 'update'),
  Permission.create('vehicles', 'delete'),
  Permission.create('branches', 'read'),
  Permission.create('branches', 'create'),
  Permission.create('branches', 'update'),
  Permission.create('branches', 'delete'),
  Permission.create('users', 'create'),
  Permission.create('users', 'read'),
  Permission.create('users', 'update'),
  Permission.create('users', 'delete'),
];

const DEFAULT_MANAGER_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('service-order', 'approve'),
  Permission.create('service-order', 'manage'),
  Permission.create('service-order', 'cancel'),
  Permission.create('clients', 'read'),
  Permission.create('clients', 'create'),
  Permission.create('clients', 'update'),
  Permission.create('inventory', 'read'),
  Permission.create('inventory', 'create'),
  Permission.create('inventory', 'update'),
  Permission.create('vehicles', 'read'),
];

const DEFAULT_STAFF_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('clients', 'read'),
  Permission.create('inventory', 'read'),
];

@Injectable()
export class PrismaRoleRepository implements IRoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(tenantId: string, id: string): Promise<RoleAggregate | null> {
    const row = await this.prisma.role.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByName(
    tenantId: string,
    name: string,
    departmentId?: string | null,
  ): Promise<RoleAggregate | null> {
    const row = await this.prisma.role.findFirst({
      where: {
        tenantId,
        name,
        departmentId: departmentId ?? null,
      },
    });
    if (row) return toAggregate(row);

    const defaults: Record<string, Permission[]> = {
      ADMIN: DEFAULT_ADMIN_PERMISSIONS,
      MANAGER: DEFAULT_MANAGER_PERMISSIONS,
      STAFF: DEFAULT_STAFF_PERMISSIONS,
    };
    const permissions = defaults[name];
    if (!permissions) return null;

    const role = RoleAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: name as RoleName,
      permissions,
      departmentId: departmentId ?? null,
    });
    await this.save(tenantId, role);
    return role;
  }

  async findAllByTenant(tenantId: string): Promise<RoleAggregate[]> {
    const rows = await this.prisma.role.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.role.deleteMany({ where: { id, tenantId } });
  }

  async save(tenantId: string, role: RoleAggregate): Promise<void> {
    const permissionsJson = role.permissions.map((p) => p.toString());
    await this.prisma.role.upsert({
      where: { id: role.id },
      create: {
        id: role.id,
        tenantId,
        version: role.version,
        name: role.name,
        branchId: role.branchId ?? undefined,
        departmentId: role.departmentId ?? undefined,
        permissions: permissionsJson,
      },
      update: {
        version: role.version,
        name: role.name,
        branchId: role.branchId ?? undefined,
        departmentId: role.departmentId ?? undefined,
        permissions: permissionsJson,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  name: string;
  branchId: string | null;
  departmentId: string | null;
  permissions: unknown;
}): RoleAggregate {
  const name = isRoleName(row.name) ? row.name : ('STAFF' as RoleName);
  const perms = Array.isArray(row.permissions)
    ? (row.permissions as string[]).map((s) => Permission.fromString(s))
    : [];
  return RoleAggregate.create({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    name,
    permissions: perms,
    branchId: row.branchId ?? null,
    departmentId: row.departmentId ?? null,
  });
}
