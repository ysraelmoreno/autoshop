import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

const TENANT_ID = 'concurrency-test-tenant';
const PARALLEL = 50;
const DB_URL = process.env.DATABASE_URL;

const describeIfDb = DB_URL ? describe : describe.skip;

describeIfDb('US-020: Concurrency Tests (requires DATABASE_URL)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = moduleFixture.get(PrismaService);
  }, 30_000);

  afterAll(async () => {
    await cleanupTenant();
    await app.close();
  }, 15_000);

  async function cleanupTenant() {
    await prisma.outboxEvent.deleteMany({ where: { tenantId: TENANT_ID } });
    await prisma.serviceOrderItem.deleteMany({
      where: { serviceOrder: { tenantId: TENANT_ID } },
    });
    await prisma.serviceOrder.deleteMany({ where: { tenantId: TENANT_ID } });
    await prisma.inventoryItem.deleteMany({ where: { tenantId: TENANT_ID } });
    await prisma.vehicle.deleteMany({ where: { tenantId: TENANT_ID } });
    await prisma.auditEntry.deleteMany({ where: { tenantId: TENANT_ID } });
  }

  async function fireRequest(
    method: 'post' | 'get',
    path: string,
    body?: Record<string, unknown>,
  ): Promise<number> {
    try {
      const req = request(app.getHttpServer())
        [method](path)
        .set('x-tenant-id', TENANT_ID);
      if (body) req.send(body);
      const res = await req;
      return res.status;
    } catch {
      return 0;
    }
  }

  describe('Vehicle: 50 parallel sell requests', () => {
    let vehicleId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/vehicles')
        .set('x-tenant-id', TENANT_ID)
        .send({ plate: `SELL-${Date.now()}` })
        .expect(201);

      vehicleId = res.body.id;
    });

    it('only 1 sell succeeds, no duplicate sale', async () => {
      const promises = Array.from({ length: PARALLEL }, () =>
        fireRequest('post', `/vehicles/${vehicleId}/sell`),
      );

      const statuses = await Promise.all(promises);
      const successes = statuses.filter((s) => s >= 200 && s < 300).length;
      const networkErrors = statuses.filter((s) => s === 0).length;
      const httpFailures = statuses.filter((s) => s >= 400).length;

      expect(successes).toBe(1);
      expect(httpFailures + networkErrors).toBe(PARALLEL - 1);

      const vehicle = await prisma.vehicle.findFirst({
        where: { id: vehicleId, tenantId: TENANT_ID },
      });
      expect(vehicle?.status).toBe('SOLD');
      expect(vehicle?.version).toBe(2);
    }, 30_000);
  });

  describe('Inventory: 50 parallel reserve attempts on item with qty 10', () => {
    let itemId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/inventory')
        .set('x-tenant-id', TENANT_ID)
        .send({
          sku: `CONC-${Date.now()}`,
          name: 'Concurrency Test Part',
          initialQuantity: 10,
        })
        .expect(201);

      itemId = res.body.id;
    });

    it('no available quantity goes below zero after parallel reservations', async () => {
      const reserveOne = async (): Promise<string> => {
        const item = await prisma.inventoryItem.findFirst({
          where: { id: itemId, tenantId: TENANT_ID },
        });
        if (!item || item.availableQuantity <= 0) return 'skip';

        try {
          const result = await prisma.inventoryItem.updateMany({
            where: { id: itemId, tenantId: TENANT_ID, version: item.version },
            data: {
              version: item.version + 1,
              availableQuantity: item.availableQuantity - 1,
              reservedQuantity: item.reservedQuantity + 1,
            },
          });
          return result.count > 0 ? 'ok' : 'conflict';
        } catch {
          return 'conflict';
        }
      };

      const promises = Array.from({ length: PARALLEL }, () => reserveOne());
      const results = await Promise.all(promises);

      const successes = results.filter((r) => r === 'ok').length;
      const conflicts = results.filter((r) => r === 'conflict').length;
      const skips = results.filter((r) => r === 'skip').length;

      expect(successes + conflicts + skips).toBe(PARALLEL);
      expect(successes).toBeGreaterThanOrEqual(1);
      expect(successes).toBeLessThanOrEqual(10);

      const finalItem = await prisma.inventoryItem.findFirst({
        where: { id: itemId, tenantId: TENANT_ID },
      });
      expect(finalItem!.availableQuantity).toBeGreaterThanOrEqual(0);
      expect(finalItem!.availableQuantity + finalItem!.reservedQuantity).toBe(
        10,
      );
    }, 30_000);
  });
});
