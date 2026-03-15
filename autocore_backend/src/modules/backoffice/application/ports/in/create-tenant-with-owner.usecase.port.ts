import type { CreateTenantWithOwnerDto } from '../../dto/create-tenant-with-owner.dto';

export interface CreateTenantWithOwnerResult {
  tenantId: string;
  tradeName: string;
  legalName: string;
  ownerId?: string;
  ownerEmail?: string;
}

export interface ICreateTenantWithOwnerUseCase {
  execute(dto: CreateTenantWithOwnerDto): Promise<CreateTenantWithOwnerResult>;
}
