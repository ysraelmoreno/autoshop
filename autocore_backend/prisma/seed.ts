import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';

const TENANT_ID = process.env.SEED_TENANT_ID ?? 'tenant-001';

const BACKOFFICE_EMAIL =
  process.env.BACKOFFICE_EMAIL ?? 'newadmin@autocore.com.br';
const BACKOFFICE_PASSWORD = process.env.BACKOFFICE_PASSWORD ?? 'Admin@123456';

const ROLES: { name: string; permissions: string[] }[] = [
  {
    name: 'ADMIN',
    permissions: [
      'service-order:read',
      'service-order:create',
      'service-order:approve',
      'service-order:manage',
      'service-order:cancel',
      'clients:read',
      'clients:create',
      'clients:update',
      'clients:delete',
      'inventory:read',
      'inventory:create',
      'inventory:update',
      'inventory:delete',
      'vehicles:read',
      'vehicles:create',
      'vehicles:update',
      'vehicles:delete',
      'branches:read',
      'branches:create',
      'branches:update',
      'branches:delete',
    ],
  },
  {
    name: 'MANAGER',
    permissions: [
      'service-order:read',
      'service-order:create',
      'service-order:approve',
      'service-order:manage',
      'service-order:cancel',
      'clients:read',
      'clients:create',
      'clients:update',
      'inventory:read',
      'inventory:create',
      'inventory:update',
      'vehicles:read',
    ],
  },
  {
    name: 'STAFF',
    permissions: [
      'service-order:read',
      'service-order:create',
      'clients:read',
      'inventory:read',
    ],
  },
];

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool as any);
  const prisma = new PrismaClient({ adapter });

  console.log(`Seeding roles for tenant: ${TENANT_ID}`);

  for (const role of ROLES) {
    const existing = await prisma.role.findFirst({
      where: { tenantId: TENANT_ID, name: role.name, departmentId: null },
    });

    if (existing) {
      console.log(`  [skip] ${role.name} already exists (id: ${existing.id})`);
      continue;
    }

    const created = await prisma.role.create({
      data: {
        id: randomUUID(),
        tenantId: TENANT_ID,
        version: 1,
        name: role.name,
        permissions: role.permissions,
      },
    });
    console.log(`  [created] ${role.name} (id: ${created.id})`);
  }

  const allRoles = await prisma.role.findMany({
    where: { tenantId: TENANT_ID },
    select: { id: true, name: true },
  });
  console.log('\nAll roles for this tenant:');
  for (const r of allRoles) {
    console.log(`  ${r.name}: ${r.id}`);
  }

  // --- Super Admin ---
  console.log('\nSeeding super admin...');
  const existingAdmin = await prisma.superAdmin.findUnique({
    where: { email: BACKOFFICE_EMAIL.toLowerCase().trim() },
  });

  if (existingAdmin) {
    console.log(
      `  [skip] Super admin already exists (id: ${existingAdmin.id})`,
    );
  } else {
    const passwordHash = await bcrypt.hash(BACKOFFICE_PASSWORD, 10);
    const admin = await prisma.superAdmin.create({
      data: {
        id: randomUUID(),
        email: BACKOFFICE_EMAIL.toLowerCase().trim(),
        passwordHash,
      },
    });
    console.log(`  [created] Super admin ${admin.email} (id: ${admin.id})`);
  }

  await prisma.$disconnect();
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
