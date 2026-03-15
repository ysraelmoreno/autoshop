import { randomUUID } from 'node:crypto';
import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import {
  canTransition,
  type ServiceOrderStatusValue,
} from '../value-objects/service-order-status.vo';
import { type FuelLevelValue, validateFuelLevel } from '../value-objects/fuel-level.vo';
import { type InspectionData, validateInspection } from '../value-objects/inspection.vo';
import { type AttachmentData, validateAttachments } from '../value-objects/attachment.vo';
import {
  ServiceOrderItem,
  type ItemType,
} from '../entities/service-order-item.entity';
import type { ServiceOrderApprovedEvent } from '../events/service-order-approved.event';
import type { ServiceOrderStartedEvent } from '../events/service-order-started.event';
import type { ServiceOrderCompletedEvent } from '../events/service-order-completed.event';
import type { ServiceOrderCancelledEvent } from '../events/service-order-cancelled.event';

interface ServiceOrderProps {
  id: string;
  tenantId: string;
  version: number;
  code: string;
  clientId: string;
  vehicleId: string;
  assignedEmployeeId?: string | null;
  createdByEmployeeId?: string | null;
  branchId?: string | null;
  status: ServiceOrderStatusValue;
  complaint?: string | null;
  initialDiagnosis?: string | null;
  odometer?: number | null;
  fuelLevel?: FuelLevelValue | null;
  requestedAt?: Date | null;
  expectedDeliveryAt?: Date | null;
  notes?: string | null;
  inspection?: InspectionData | null;
  attachments?: AttachmentData[] | null;
  discount: number;
  approvedBy?: string | null;
  approvalChannel?: string | null;
  approvedAt?: Date | null;
  createdAt: Date;
  items: ServiceOrderItem[];
}

export class ServiceOrderAggregate extends BaseAggregate {
  readonly code: string;
  readonly clientId: string;
  readonly vehicleId: string;
  readonly assignedEmployeeId: string | null;
  readonly createdByEmployeeId: string | null;
  readonly branchId: string | null;
  readonly status: ServiceOrderStatusValue;
  readonly complaint: string | null;
  readonly initialDiagnosis: string | null;
  readonly odometer: number | null;
  readonly fuelLevel: FuelLevelValue | null;
  readonly requestedAt: Date | null;
  readonly expectedDeliveryAt: Date | null;
  readonly notes: string | null;
  readonly inspection: InspectionData | null;
  readonly attachments: AttachmentData[] | null;
  readonly discount: number;
  readonly approvedBy: string | null;
  readonly approvalChannel: string | null;
  readonly approvedAt: Date | null;
  readonly createdAt: Date;
  private readonly _items: ServiceOrderItem[];

  private constructor(props: ServiceOrderProps) {
    super(props);
    this.code = props.code;
    this.clientId = props.clientId;
    this.vehicleId = props.vehicleId;
    this.assignedEmployeeId = props.assignedEmployeeId ?? null;
    this.createdByEmployeeId = props.createdByEmployeeId ?? null;
    this.branchId = props.branchId ?? null;
    this.status = props.status;
    this.complaint = props.complaint ?? null;
    this.initialDiagnosis = props.initialDiagnosis ?? null;
    this.odometer = props.odometer ?? null;
    this.fuelLevel = props.fuelLevel ?? null;
    this.requestedAt = props.requestedAt ?? null;
    this.expectedDeliveryAt = props.expectedDeliveryAt ?? null;
    this.notes = props.notes ?? null;
    this.inspection = props.inspection ?? null;
    this.attachments = props.attachments ?? null;
    this.discount = props.discount;
    this.approvedBy = props.approvedBy ?? null;
    this.approvalChannel = props.approvalChannel ?? null;
    this.approvedAt = props.approvedAt ?? null;
    this.createdAt = props.createdAt;
    this._items = [...props.items];
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    code: string;
    clientId: string;
    vehicleId: string;
    assignedEmployeeId?: string | null;
    createdByEmployeeId?: string | null;
    branchId?: string | null;
    complaint?: string | null;
    initialDiagnosis?: string | null;
    odometer?: number | null;
    fuelLevel?: string | null;
    requestedAt?: Date | null;
    expectedDeliveryAt?: Date | null;
    notes?: string | null;
    inspection?: unknown;
    attachments?: unknown;
    discount?: number;
    items?: Array<{
      id: string;
      description: string;
      type: ItemType;
      quantity: number;
      unitPrice: number;
      inventoryItemId?: string | null;
      serviceId?: string | null;
      productId?: string | null;
    }>;
  }): ServiceOrderAggregate {
    const fuelLevel = validateFuelLevel(props.fuelLevel);
    const inspection = validateInspection(props.inspection);
    const attachments = validateAttachments(props.attachments);
    const discount = props.discount ?? 0;
    if (discount < 0) throw new Error('Discount cannot be negative');

    const items = (props.items ?? []).map((i) => ServiceOrderItem.create(i));

    return new ServiceOrderAggregate({
      id: props.id,
      tenantId: props.tenantId,
      version: props.version,
      code: props.code,
      clientId: props.clientId,
      vehicleId: props.vehicleId,
      assignedEmployeeId: props.assignedEmployeeId,
      createdByEmployeeId: props.createdByEmployeeId,
      branchId: props.branchId,
      status: 'DRAFT',
      complaint: props.complaint,
      initialDiagnosis: props.initialDiagnosis,
      odometer: props.odometer,
      fuelLevel,
      requestedAt: props.requestedAt,
      expectedDeliveryAt: props.expectedDeliveryAt,
      notes: props.notes,
      inspection,
      attachments,
      discount,
      createdAt: new Date(),
      items,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    code: string;
    clientId: string;
    vehicleId: string;
    assignedEmployeeId?: string | null;
    createdByEmployeeId?: string | null;
    branchId?: string | null;
    status: ServiceOrderStatusValue;
    complaint?: string | null;
    initialDiagnosis?: string | null;
    odometer?: number | null;
    fuelLevel?: FuelLevelValue | null;
    requestedAt?: Date | null;
    expectedDeliveryAt?: Date | null;
    notes?: string | null;
    inspection?: InspectionData | null;
    attachments?: AttachmentData[] | null;
    discount: number;
    approvedBy?: string | null;
    approvalChannel?: string | null;
    approvedAt?: Date | null;
    createdAt: Date;
    items: ServiceOrderItem[];
  }): ServiceOrderAggregate {
    return new ServiceOrderAggregate({
      ...props,
      discount: props.discount ?? 0,
    });
  }

  getItems(): readonly ServiceOrderItem[] {
    return this._items;
  }

  getPartItemsForReservation(): readonly {
    inventoryItemId: string;
    quantity: number;
  }[] {
    return this._items
      .filter(
        (i) =>
          i.type === 'PART' &&
          i.inventoryItemId != null &&
          i.inventoryItemId !== '',
      )
      .map((i) => ({
        inventoryItemId: i.inventoryItemId!,
        quantity: i.quantity,
      }));
  }

  getSubtotal(): number {
    return this._items.reduce((sum, item) => sum + item.getAmount(), 0);
  }

  getTotal(): number {
    return this.getSubtotal() - this.discount;
  }

  private cloneWith(overrides: Partial<ServiceOrderProps>): ServiceOrderAggregate {
    return new ServiceOrderAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version,
      code: this.code,
      clientId: this.clientId,
      vehicleId: this.vehicleId,
      assignedEmployeeId: this.assignedEmployeeId,
      createdByEmployeeId: this.createdByEmployeeId,
      branchId: this.branchId,
      status: this.status,
      complaint: this.complaint,
      initialDiagnosis: this.initialDiagnosis,
      odometer: this.odometer,
      fuelLevel: this.fuelLevel,
      requestedAt: this.requestedAt,
      expectedDeliveryAt: this.expectedDeliveryAt,
      notes: this.notes,
      inspection: this.inspection,
      attachments: this.attachments,
      discount: this.discount,
      approvedBy: this.approvedBy,
      approvalChannel: this.approvalChannel,
      approvedAt: this.approvedAt,
      createdAt: this.createdAt,
      items: this._items,
      ...overrides,
    });
  }

  addItem(props: {
    id: string;
    description: string;
    type: ItemType;
    quantity: number;
    unitPrice: number;
    inventoryItemId?: string | null;
    serviceId?: string | null;
    productId?: string | null;
  }): ServiceOrderAggregate {
    if (this.status !== 'DRAFT') {
      throw new Error('Can only add items to DRAFT order');
    }
    const item = ServiceOrderItem.create(props);
    return this.cloneWith({
      version: this.version + 1,
      items: [...this._items, item],
    });
  }

  approve(approvedBy?: string, approvalChannel?: string): ServiceOrderAggregate {
    if (!canTransition(this.status, 'APPROVED')) {
      throw new Error(`Cannot approve from status ${this.status}`);
    }
    const next = this.cloneWith({
      version: this.version + 1,
      status: 'APPROVED',
      approvedBy: approvedBy ?? null,
      approvalChannel: approvalChannel ?? null,
      approvedAt: new Date(),
    });
    const event: ServiceOrderApprovedEvent = {
      eventId: randomUUID(),
      type: 'ServiceOrderApproved',
      occurredAt: new Date(),
      aggregateId: this.id,
      tenantId: this.tenantId,
      serviceOrderId: this.id,
      clientId: this.clientId,
      items: this.getPartItemsForReservation(),
    };
    next.addDomainEvent(event);
    return next;
  }

  startProgress(): ServiceOrderAggregate {
    if (!canTransition(this.status, 'IN_PROGRESS')) {
      throw new Error(`Cannot start progress from status ${this.status}`);
    }
    const next = this.cloneWith({
      version: this.version + 1,
      status: 'IN_PROGRESS',
    });
    const event: ServiceOrderStartedEvent = {
      eventId: randomUUID(),
      type: 'ServiceOrderStarted',
      occurredAt: new Date(),
      aggregateId: this.id,
      tenantId: this.tenantId,
      serviceOrderId: this.id,
      clientId: this.clientId,
    };
    next.addDomainEvent(event);
    return next;
  }

  complete(): ServiceOrderAggregate {
    if (!canTransition(this.status, 'DONE')) {
      throw new Error(`Cannot complete from status ${this.status}`);
    }
    const next = this.cloneWith({
      version: this.version + 1,
      status: 'DONE',
    });
    const event: ServiceOrderCompletedEvent = {
      eventId: randomUUID(),
      type: 'ServiceOrderCompleted',
      occurredAt: new Date(),
      aggregateId: this.id,
      tenantId: this.tenantId,
      serviceOrderId: this.id,
      clientId: this.clientId,
    };
    next.addDomainEvent(event);
    return next;
  }

  cancel(): ServiceOrderAggregate {
    if (!canTransition(this.status, 'CANCELLED')) {
      throw new Error(`Cannot cancel from status ${this.status}`);
    }
    const next = this.cloneWith({
      version: this.version + 1,
      status: 'CANCELLED',
    });
    const event: ServiceOrderCancelledEvent = {
      eventId: randomUUID(),
      type: 'ServiceOrderCancelled',
      occurredAt: new Date(),
      aggregateId: this.id,
      tenantId: this.tenantId,
      serviceOrderId: this.id,
      clientId: this.clientId,
    };
    next.addDomainEvent(event);
    return next;
  }

  assignEmployee(employeeId: string): ServiceOrderAggregate {
    if (this.status !== 'DRAFT' && this.status !== 'APPROVED') {
      throw new Error(
        `Can only assign employee in DRAFT or APPROVED status, current: ${this.status}`,
      );
    }
    return this.cloneWith({
      version: this.version + 1,
      assignedEmployeeId: employeeId,
    });
  }
}
