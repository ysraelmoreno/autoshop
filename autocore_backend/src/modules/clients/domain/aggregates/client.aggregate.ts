import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import type { ClientType } from '../value-objects/client-type.vo';
import type { Document } from '../value-objects/document.vo';

/**
 * Cliente como Aggregate Root. Cadastro PF/PJ; version para optimistic locking.
 */
export class ClientAggregate extends BaseAggregate {
  readonly document: Document;
  readonly name: string;
  readonly type: ClientType;
  readonly tradeName: string | null;
  readonly email: string | null;
  readonly phone: string | null;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    document: Document;
    name: string;
    type: ClientType;
    tradeName?: string | null;
    email?: string | null;
    phone?: string | null;
  }) {
    super(props);
    this.document = props.document;
    this.name = props.name;
    this.type = props.type;
    this.tradeName = props.tradeName ?? null;
    this.email = props.email ?? null;
    this.phone = props.phone ?? null;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    document: Document;
    name: string;
    type: ClientType;
    tradeName?: string | null;
    email?: string | null;
    phone?: string | null;
  }): ClientAggregate {
    return new ClientAggregate(props);
  }
}
