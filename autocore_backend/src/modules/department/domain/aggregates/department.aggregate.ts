import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import {
  isValidDepartmentType,
  type DepartmentTypeValue,
} from '../value-objects/department-type.vo';

export class DepartmentAggregate extends BaseAggregate {
  readonly name: string;
  readonly type: DepartmentTypeValue;
  readonly isActive: boolean;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    type: DepartmentTypeValue;
    isActive: boolean;
  }) {
    super(props);
    this.name = props.name;
    this.type = props.type;
    this.isActive = props.isActive;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    type: string;
  }): DepartmentAggregate {
    if (!props.name.trim()) {
      throw new Error('Department name is required');
    }
    if (!isValidDepartmentType(props.type)) {
      throw new Error(`Invalid department type: ${props.type}`);
    }
    return new DepartmentAggregate({
      ...props,
      type: props.type,
      isActive: true,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    type: DepartmentTypeValue;
    isActive: boolean;
  }): DepartmentAggregate {
    return new DepartmentAggregate(props);
  }

  deactivate(): DepartmentAggregate {
    if (!this.isActive) throw new Error('Department is already inactive');
    return new DepartmentAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: this.name,
      type: this.type,
      isActive: false,
    });
  }

  activate(): DepartmentAggregate {
    if (this.isActive) throw new Error('Department is already active');
    return new DepartmentAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: this.name,
      type: this.type,
      isActive: true,
    });
  }

  rename(name: string): DepartmentAggregate {
    if (!name.trim()) throw new Error('Department name is required');
    return new DepartmentAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: name.trim(),
      type: this.type,
      isActive: this.isActive,
    });
  }
}
