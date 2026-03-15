import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

export class BranchAggregate extends BaseAggregate {
  readonly name: string;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
  }) {
    super(props);
    this.name = props.name;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
  }): BranchAggregate {
    const trimmed = props.name.trim();
    if (!trimmed) throw new Error('Branch name is required');
    return new BranchAggregate({ ...props, name: trimmed });
  }

  withName(name: string): BranchAggregate {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Branch name is required');
    return new BranchAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: trimmed,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
  }): BranchAggregate {
    return new BranchAggregate(props);
  }
}
