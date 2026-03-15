import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import type { IDeleteClientUseCase } from '../ports/in/delete-client.usecase.port';
import { CLIENT_REPOSITORY } from '../constants';

@Injectable()
export class DeleteClientUseCase implements IDeleteClientUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CLIENT_REPOSITORY) private readonly repository: IClientRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const tenantId = this.tenantContext.getTenantId();
    await this.repository.delete(tenantId, id);
  }
}
