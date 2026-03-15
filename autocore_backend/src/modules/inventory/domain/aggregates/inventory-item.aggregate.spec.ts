import { InventoryItemAggregate } from './inventory-item.aggregate';

function makeItem(available = 10, reserved = 0) {
  return InventoryItemAggregate.create({
    id: 'item-1',
    tenantId: 'tenant-1',
    version: 1,
    sku: 'SKU-001',
    name: 'Brake Pad',
    initialQuantity: available,
  });
}

describe('InventoryItemAggregate', () => {
  describe('reserve()', () => {
    it('decrements available and increments reserved', () => {
      const item = makeItem(10);
      const reserved = item.reserve(3);
      expect(reserved.availableQuantity).toBe(7);
      expect(reserved.reservedQuantity).toBe(3);
      expect(reserved.version).toBe(2);
    });

    it('throws when requested quantity exceeds available', () => {
      const item = makeItem(5);
      expect(() => item.reserve(6)).toThrow('Insufficient stock');
    });

    it('throws when requested quantity equals zero', () => {
      const item = makeItem(10);
      expect(() => item.reserve(0)).toThrow('positive');
    });

    it('allows exact depletion without going negative', () => {
      const item = makeItem(3);
      const depleted = item.reserve(3);
      expect(depleted.availableQuantity).toBe(0);
      expect(depleted.reservedQuantity).toBe(3);
    });

    it('prevents negative stock via sequential reservations', () => {
      const item = makeItem(10);
      const after5 = item.reserve(5);
      const after3 = after5.reserve(3);
      expect(after3.availableQuantity).toBe(2);
      expect(() => after3.reserve(3)).toThrow('Insufficient stock');
    });
  });

  describe('concurrent reserve simulation (same version, divergent branches)', () => {
    it('each branch sees correct state independently', () => {
      const item = makeItem(10);
      const branchA = item.reserve(6);
      const branchB = item.reserve(7);
      expect(branchA.availableQuantity).toBe(4);
      expect(branchB.availableQuantity).toBe(3);
      expect(branchA.version).toBe(branchB.version);
    });
  });

  describe('adjustAvailable()', () => {
    it('cannot produce negative quantity', () => {
      const item = makeItem(5);
      expect(() => item.adjustAvailable(-6)).toThrow('negative');
    });
  });

  describe('create()', () => {
    it('rejects negative initial quantity', () => {
      expect(() =>
        InventoryItemAggregate.create({
          id: 'x',
          tenantId: 't',
          version: 1,
          sku: 'S',
          name: 'N',
          initialQuantity: -1,
        }),
      ).toThrow('negative');
    });
  });
});
