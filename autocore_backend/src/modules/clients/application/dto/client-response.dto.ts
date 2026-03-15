import type { ClientType } from '../../domain/value-objects/client-type.vo';

export class ClientResponseDto {
  id!: string;
  document!: string;
  name!: string;
  type!: ClientType;
  tradeName!: string | null;
  email!: string | null;
  phone!: string | null;
  version!: number;
}
