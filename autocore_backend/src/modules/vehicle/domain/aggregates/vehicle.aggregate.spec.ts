import { VehicleAggregate } from './vehicle.aggregate';

function makeVehicle(status: 'AVAILABLE' | 'RESERVED' | 'SOLD' = 'AVAILABLE') {
  if (status === 'AVAILABLE') {
    return VehicleAggregate.create({
      id: 'v-1',
      tenantId: 'tenant-1',
      version: 1,
      plate: 'ABC-1234',
    });
  }
  return VehicleAggregate.fromPersistence({
    id: 'v-1',
    tenantId: 'tenant-1',
    version: 1,
    plate: 'ABC-1234',
    description: null,
    status,
  });
}

describe('VehicleAggregate', () => {
  describe('sell()', () => {
    it('transitions AVAILABLE → SOLD', () => {
      const vehicle = makeVehicle('AVAILABLE');
      const sold = vehicle.sell();
      expect(sold.status).toBe('SOLD');
      expect(sold.version).toBe(2);
    });

    it('transitions RESERVED → SOLD', () => {
      const vehicle = makeVehicle('RESERVED');
      const sold = vehicle.sell();
      expect(sold.status).toBe('SOLD');
    });

    it('throws when trying to sell an already SOLD vehicle', () => {
      const vehicle = makeVehicle('SOLD');
      expect(() => vehicle.sell()).toThrow('Cannot sell from status SOLD');
    });

    it('emits VehicleSoldEvent', () => {
      const vehicle = makeVehicle('AVAILABLE');
      const sold = vehicle.sell();
      expect(sold.domainEvents).toHaveLength(1);
      expect(sold.domainEvents[0].type).toBe('VehicleSold');
    });
  });

  describe('double sell prevention (concurrent branches from same version)', () => {
    it('both branches produce SOLD independently — repository must reject second', () => {
      const vehicle = makeVehicle('AVAILABLE');
      const branchA = vehicle.sell();
      const branchB = vehicle.sell();
      expect(branchA.status).toBe('SOLD');
      expect(branchB.status).toBe('SOLD');
      expect(branchA.version).toBe(branchB.version);
    });
  });

  describe('reserve()', () => {
    it('transitions AVAILABLE → RESERVED', () => {
      const vehicle = makeVehicle('AVAILABLE');
      expect(vehicle.reserve().status).toBe('RESERVED');
    });

    it('throws from SOLD', () => {
      const vehicle = makeVehicle('SOLD');
      expect(() => vehicle.reserve()).toThrow();
    });
  });

  describe('release()', () => {
    it('transitions RESERVED → AVAILABLE', () => {
      const vehicle = makeVehicle('RESERVED');
      expect(vehicle.release().status).toBe('AVAILABLE');
    });

    it('throws from SOLD', () => {
      const vehicle = makeVehicle('SOLD');
      expect(() => vehicle.release()).toThrow();
    });
  });

  describe('create()', () => {
    it('rejects empty plate', () => {
      expect(() =>
        VehicleAggregate.create({
          id: 'x',
          tenantId: 't',
          version: 1,
          plate: '   ',
        }),
      ).toThrow('required');
    });

    it('normalizes plate to uppercase', () => {
      const v = VehicleAggregate.create({
        id: 'x',
        tenantId: 't',
        version: 1,
        plate: 'abc-1234',
      });
      expect(v.plate).toBe('ABC-1234');
    });
  });
});
