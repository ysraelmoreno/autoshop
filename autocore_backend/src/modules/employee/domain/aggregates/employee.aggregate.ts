import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import {
  isValidPosition,
  type EmployeePositionValue,
} from '../value-objects/employee-position.vo';

export class EmployeeAggregate extends BaseAggregate {
  readonly userId: string;
  readonly displayName: string;
  readonly position: EmployeePositionValue;
  readonly specializations: readonly string[];
  readonly branchId: string | null;
  readonly departmentId: string | null;
  readonly isActive: boolean;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    userId: string;
    displayName: string;
    position: EmployeePositionValue;
    specializations: readonly string[];
    branchId?: string | null;
    departmentId?: string | null;
    isActive: boolean;
  }) {
    super(props);
    this.userId = props.userId;
    this.displayName = props.displayName;
    this.position = props.position;
    this.specializations = props.specializations;
    this.branchId = props.branchId ?? null;
    this.departmentId = props.departmentId ?? null;
    this.isActive = props.isActive;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    userId: string;
    displayName: string;
    position: string;
    specializations?: string[];
    branchId?: string | null;
    departmentId?: string | null;
  }): EmployeeAggregate {
    if (!props.displayName.trim()) {
      throw new Error('Display name is required');
    }
    if (!isValidPosition(props.position)) {
      throw new Error(`Invalid position: ${props.position}`);
    }

    return new EmployeeAggregate({
      ...props,
      position: props.position,
      specializations: props.specializations ?? [],
      isActive: true,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    userId: string;
    displayName: string;
    position: EmployeePositionValue;
    specializations: readonly string[];
    branchId: string | null;
    departmentId: string | null;
    isActive: boolean;
  }): EmployeeAggregate {
    return new EmployeeAggregate(props);
  }

  deactivate(): EmployeeAggregate {
    if (!this.isActive) {
      throw new Error('Employee is already inactive');
    }
    return new EmployeeAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      userId: this.userId,
      displayName: this.displayName,
      position: this.position,
      specializations: this.specializations,
      branchId: this.branchId,
      departmentId: this.departmentId,
      isActive: false,
    });
  }

  activate(): EmployeeAggregate {
    if (this.isActive) {
      throw new Error('Employee is already active');
    }
    return new EmployeeAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      userId: this.userId,
      displayName: this.displayName,
      position: this.position,
      specializations: this.specializations,
      branchId: this.branchId,
      departmentId: this.departmentId,
      isActive: true,
    });
  }

  updatePosition(position: string): EmployeeAggregate {
    if (!isValidPosition(position)) {
      throw new Error(`Invalid position: ${position}`);
    }
    return new EmployeeAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      userId: this.userId,
      displayName: this.displayName,
      position,
      specializations: this.specializations,
      branchId: this.branchId,
      departmentId: this.departmentId,
      isActive: this.isActive,
    });
  }
}
