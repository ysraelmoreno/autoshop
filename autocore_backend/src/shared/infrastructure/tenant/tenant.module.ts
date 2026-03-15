import { Global, Module } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../domain/tenant-context.interface';
import { TenantContextService } from './tenant-context.service';

@Global()
@Module({
  providers: [
    {
      provide: TENANT_CONTEXT,
      useClass: TenantContextService,
    },
  ],
  exports: [TENANT_CONTEXT],
})
export class TenantModule {}
